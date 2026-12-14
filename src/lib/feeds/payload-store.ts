import type { FeedEntry, FeedEvent, FeedItem, StoredEntry } from "./schema";
import { contentHashOf } from "./adapter";
import type { FeedStore, UpsertResult } from "./store";
import type { InMemoryFeedStore } from "./store";

/**
 * Durable feed store (W3 blocker 3): news items persist to the Payload
 * `imported-items` collection, district events to `events`, upserting by
 * feedSource+externalId. The wrapped InMemoryFeedStore stays the read path
 * (read-through cache); on a cold start the store rehydrates from Payload
 * so a restart never silently empties /rss.xml or /feeds/events.ics.
 *
 * Payload init is lazy and degrades to memory-only (logged once) when the
 * database is unreachable, so tests and dev without Postgres still work.
 */

/** Registered feed sources: Sources-collection row facts for auto-creation. */
const SOURCE_ROWS: Record<string, { level: string; endpointUrl: string; format: string }> = {
  "rotary-international": {
    level: "international",
    endpointUrl: "https://www.rotary.org/rss.xml",
    format: "rss",
  },
  "rotary-gbi": {
    level: "gbi",
    endpointUrl: "https://www.rotarygbi.org/feed/",
    format: "rss",
  },
  "district-1070-calendar": {
    level: "district",
    endpointUrl: "https://rotary-ribi.org/districts/calendar.php?DistrictNo=1070",
    format: "ics",
  },
};

/** Structural subset of the Payload Local API this store uses. */
export interface PayloadLike {
  find(options: {
    collection: string;
    where?: Record<string, unknown>;
    limit?: number;
    pagination?: boolean;
  }): Promise<{ docs: PayloadDoc[] }>;
  create(options: {
    collection: string;
    data: Record<string, unknown>;
  }): Promise<PayloadDoc>;
  update(options: {
    collection: string;
    id: number | string;
    data: Record<string, unknown>;
  }): Promise<PayloadDoc>;
}

export interface PayloadDoc {
  id?: number | string;
  [key: string]: unknown;
}

const HYDRATE_LIMIT = 1000;

export class PayloadFeedStore implements FeedStore {
  private payloadPromise: Promise<PayloadLike | null> | undefined;
  private degraded = false;
  private hydrated = false;

  constructor(
    private readonly cache: InMemoryFeedStore,
    private readonly payloadFactory: () => Promise<PayloadLike> = defaultPayload,
  ) {}

  private async payload(): Promise<PayloadLike | null> {
    if (this.degraded) return null;
    this.payloadPromise ??= this.payloadFactory().catch((error: unknown) => {
      this.degraded = true;
      console.warn(
        "[feeds] Payload store unavailable, degrading to memory-only:",
        error instanceof Error ? error.message : String(error),
      );
      return null;
    });
    return this.payloadPromise;
  }

  async upsert(entry: FeedEntry, now: Date = new Date()): Promise<UpsertResult> {
    // Memory stays the read path; Payload is the durable write path.
    const result = await this.cache.upsert(entry, now);
    if (result.action === "unchanged") return result;
    const payload = await this.payload();
    if (!payload) return result;
    try {
      await this.persist(payload, entry, result, now);
    } catch (error) {
      // Never sink a sync over a persistence blip; the in-memory entry is
      // already stored and the next run re-attempts the upsert.
      console.warn(
        `[feeds] durable persist failed for ${entry.source}:`,
        error instanceof Error ? error.message : String(error),
      );
    }
    return result;
  }

  async get(identityKey: string): Promise<StoredEntry | undefined> {
    const cached = await this.cache.get(identityKey);
    if (cached) return cached;
    await this.hydrate();
    return this.cache.get(identityKey);
  }

  async listAll(): Promise<StoredEntry[]> {
    await this.hydrate();
    return this.cache.listAll();
  }

  async listBySource(source: string): Promise<StoredEntry[]> {
    await this.hydrate();
    return this.cache.listBySource(source);
  }

  /** Rehydrate the read-through cache from Payload on a cold start. */
  private async hydrate(): Promise<void> {
    if (this.hydrated) return;
    this.hydrated = true;
    const payload = await this.payload();
    if (!payload) return;
    try {
      const [items, events] = await Promise.all([
        payload.find({ collection: "imported-items", limit: HYDRATE_LIMIT, pagination: false }),
        payload.find({ collection: "events", where: { feedSource: { exists: true } }, limit: HYDRATE_LIMIT, pagination: false }),
      ]);
      for (const doc of items.docs) {
        const stored = storedFromImportedItem(doc);
        if (stored) this.cache.restore(stored);
      }
      for (const doc of events.docs) {
        const stored = storedFromEventDoc(doc);
        if (stored) this.cache.restore(stored);
      }
    } catch (error) {
      console.warn(
        "[feeds] store rehydration failed:",
        error instanceof Error ? error.message : String(error),
      );
    }
  }

  private async persist(
    payload: PayloadLike,
    entry: FeedEntry,
    result: UpsertResult,
    now: Date,
  ): Promise<void> {
    const externalId = entry.externalId ?? `hash:${contentHashOf(entry)}`;
    const isoNow = now.toISOString();
    if (entry.kind === "news") {
      await this.persistNews(payload, entry, externalId, result, isoNow);
    } else {
      await this.persistEvent(payload, entry, externalId, result, isoNow);
    }
  }

  private async persistNews(
    payload: PayloadLike,
    entry: FeedItem,
    externalId: string,
    result: UpsertResult,
    isoNow: string,
  ): Promise<void> {
    const sourceId = await this.ensureSourceDoc(payload, entry.source);
    const existing = await payload.find({
      collection: "imported-items",
      where: {
        and: [
          { source: { equals: sourceId } },
          { externalId: { equals: externalId } },
        ],
      },
      limit: 1,
    });
    const data = {
      source: sourceId,
      feedSource: entry.source,
      externalId,
      canonicalUrl: entry.url,
      title: entry.title,
      excerpt: entry.summary,
      publishedAtSource: entry.publishedAt,
      fetchedAt: isoNow,
      isEvent: false,
      contentHash: contentHashOf(entry),
      revision: result.revision,
      firstSeenAt: result.action === "inserted" ? isoNow : existing.docs[0]?.firstSeenAt,
      lastSeenAt: isoNow,
    };
    if (existing.docs[0]?.id !== undefined) {
      await payload.update({
        collection: "imported-items",
        id: existing.docs[0].id,
        data,
      });
    } else {
      await payload.create({ collection: "imported-items", data });
    }
  }

  private async persistEvent(
    payload: PayloadLike,
    entry: FeedEvent,
    externalId: string,
    result: UpsertResult,
    isoNow: string,
  ): Promise<void> {
    const existing = await payload.find({
      collection: "events",
      where: {
        and: [
          { feedSource: { equals: entry.source } },
          { externalId: { equals: externalId } },
        ],
      },
      limit: 1,
    });
    const data = {
      title: entry.title,
      summary: entry.summary ?? entry.title,
      feedSource: entry.source,
      externalId,
      startDate: entry.startAt,
      endDate: entry.endAt ?? entry.startAt,
      timezone: "Europe/London",
      venue: entry.location,
      bookingUrl: entry.url || undefined,
      allDay: entry.allDay,
      cancelled: entry.cancelled,
      visibility: "public",
      status: "draft", // imported events await editorial review
      slug: `imported-${externalId}`.slice(0, 240).replace(/[^\w-]+/g, "-"),
      contentHash: contentHashOf(entry),
      revision: result.revision,
      firstSeenAt: result.action === "inserted" ? isoNow : existing.docs[0]?.firstSeenAt,
      lastSeenAt: isoNow,
    };
    if (existing.docs[0]?.id !== undefined) {
      await payload.update({
        collection: "events",
        id: existing.docs[0].id,
        data,
      });
    } else {
      await payload.create({ collection: "events", data });
    }
  }

  /** Find-or-create the Sources registry row a feed source maps to. */
  private async ensureSourceDoc(payload: PayloadLike, source: string): Promise<number | string> {
    const found = await payload.find({
      collection: "sources",
      where: { name: { equals: source } },
      limit: 1,
    });
    const existing = found.docs[0];
    if (existing?.id !== undefined) return existing.id;
    const row = SOURCE_ROWS[source] ?? {
      level: "district",
      endpointUrl: "",
      format: "rss",
    };
    const created = await payload.create({
      collection: "sources",
      data: {
        name: source,
        level: row.level,
        endpointUrl: row.endpointUrl,
        format: row.format,
        status: "active",
      },
    });
    if (created.id === undefined) throw new Error(`Sources create returned no id for ${source}`);
    return created.id;
  }
}

/** Rebuild a StoredEntry from an imported-items doc (cold-start rehydration). */
export function storedFromImportedItem(doc: PayloadDoc): StoredEntry | undefined {
  const feedSource = doc.feedSource;
  const title = doc.title;
  const canonicalUrl = doc.canonicalUrl;
  const publishedAtSource = doc.publishedAtSource;
  const externalId = doc.externalId;
  const contentHash = doc.contentHash;
  if (
    typeof feedSource !== "string" ||
    typeof title !== "string" ||
    typeof canonicalUrl !== "string" ||
    typeof publishedAtSource !== "string" ||
    typeof externalId !== "string" ||
    typeof contentHash !== "string"
  ) {
    return undefined;
  }
  const entry: FeedItem = {
    kind: "news",
    source: feedSource as FeedItem["source"],
    title,
    url: canonicalUrl,
    publishedAt: publishedAtSource,
    ...(typeof doc.excerpt === "string" ? { summary: doc.excerpt } : {}),
    externalId,
  };
  return {
    entry,
    contentHash,
    revision: typeof doc.revision === "number" ? doc.revision : 0,
    firstSeenAt: typeof doc.firstSeenAt === "string" ? doc.firstSeenAt : publishedAtSource,
    lastSeenAt: typeof doc.lastSeenAt === "string" ? doc.lastSeenAt : publishedAtSource,
  };
}

/** Rebuild a StoredEntry from an events doc (cold-start rehydration). */
export function storedFromEventDoc(doc: PayloadDoc): StoredEntry | undefined {
  const feedSource = doc.feedSource;
  const title = doc.title;
  const startDate = doc.startDate;
  const contentHash = doc.contentHash;
  const externalId = doc.externalId;
  if (
    typeof feedSource !== "string" ||
    typeof title !== "string" ||
    typeof startDate !== "string" ||
    typeof contentHash !== "string" ||
    typeof externalId !== "string"
  ) {
    return undefined;
  }
  const entry: FeedEvent = {
    kind: "event",
    source: feedSource as FeedEvent["source"],
    title,
    url: typeof doc.bookingUrl === "string" ? doc.bookingUrl : "",
    publishedAt: startDate,
    startAt: startDate,
    ...(typeof doc.endDate === "string" ? { endAt: doc.endDate } : {}),
    allDay: doc.allDay === true,
    visibility: "public",
    cancelled: doc.cancelled === true,
    externalId,
    ...(typeof doc.venue === "string" ? { location: doc.venue } : {}),
  };
  return {
    entry,
    contentHash,
    revision: typeof doc.revision === "number" ? doc.revision : 0,
    firstSeenAt: typeof doc.firstSeenAt === "string" ? doc.firstSeenAt : startDate,
    lastSeenAt: typeof doc.lastSeenAt === "string" ? doc.lastSeenAt : startDate,
  };
}

/** Default factory: the app's Payload config, initialised lazily. */
async function defaultPayload(): Promise<PayloadLike> {
  const { getPayload } = await import("payload");
  const { default: config } = await import("../../payload/payload.config");
  const payload = await getPayload({ config });
  return payload as unknown as PayloadLike;
}