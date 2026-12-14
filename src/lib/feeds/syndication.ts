import { logFeed } from "./log";
import type { FreshnessLabel } from "./schema";

/**
 * First-party syndication (§13.7, PLAN §6): /rss.xml and /feeds/events.ics
 * serve approved, published FIRST-PARTY club content only — imported
 * external content never appears in these feeds. Queries run through the
 * Payload Local API; on failure the last-good result is served with a
 * stale/failed freshness label (§13.6).
 *
 * A combined wider-Rotary calendar, if ever added, must be labelled and
 * attributed separately (see WIDER_ROTARY_CALENDAR_NOTE) — it is not part
 * of these feeds.
 */

export const WIDER_ROTARY_CALENDAR_NOTE =
  "Wider-Rotary events are aggregated on the news hub with attribution; they are not part of the club events feed.";

export interface FirstPartyNewsItem {
  slug: string;
  title: string;
  summary: string;
  publishedAt: string;
  url: string;
  author?: string;
}

export interface FirstPartyEvent {
  slug: string;
  title: string;
  summary: string;
  startAt: string;
  endAt?: string;
  timezone: string;
  venue?: string;
  url?: string;
  allDay: boolean;
  cancelled: boolean;
  cancellationNote?: string;
}

export interface SyndicationResult<T> {
  items: T[];
  /** Freshness of the served data: fresh when queried live, stale/failed
   *  when served from the last-good cache after a query failure. */
  freshness: FreshnessLabel;
}

interface PayloadDocLike {
  id?: number | string;
  slug?: unknown;
  title?: unknown;
  summary?: unknown;
  publishedDate?: unknown;
  publishedAt?: unknown;
  author?: unknown;
  startDate?: unknown;
  endDate?: unknown;
  timezone?: unknown;
  venue?: unknown;
  bookingUrl?: unknown;
  allDay?: unknown;
  cancelled?: unknown;
  cancellationNote?: unknown;
  [key: string]: unknown;
}

interface SyndicationPayload {
  find(options: {
    collection: string;
    where?: Record<string, unknown>;
    sort?: string;
    limit?: number;
    depth?: number;
    pagination?: boolean;
  }): Promise<{ docs: PayloadDocLike[] }>;
}

let lastGoodNews: FirstPartyNewsItem[] | undefined;
let lastGoodEvents: FirstPartyEvent[] | undefined;

async function payload(): Promise<SyndicationPayload | null> {
  try {
    const { getPayload } = await import("payload");
    const { default: config } = await import("@/payload/payload.config");
    const instance = await getPayload({ config });
    return instance as unknown as SyndicationPayload;
  } catch (error) {
    logFeed("warn", "Syndication CMS query unavailable", {
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/** Approved, published first-party club news, newest first. */
export async function getFirstPartyNews(limit = 50): Promise<SyndicationResult<FirstPartyNewsItem>> {
  const cms = await payload();
  if (!cms) {
    return {
      items: lastGoodNews ?? [],
      freshness: lastGoodNews ? "stale" : "failed",
    };
  }
  try {
    const { docs } = await cms.find({
      collection: "news",
      where: { and: [{ status: { equals: "published" } }] },
      sort: "-publishedDate",
      limit,
      depth: 0,
      pagination: false,
    });
    const items = docs
      .map((doc): FirstPartyNewsItem | null => {
        const slug = str(doc.slug) || String(doc.id ?? "");
        const title = str(doc.title);
        if (!slug || !title) return null;
        return {
          slug,
          title,
          summary: str(doc.summary),
          publishedAt: str(doc.publishedDate) || str(doc.publishedAt),
          url: `/news/${slug}`,
          ...(str(doc.author) ? { author: str(doc.author) } : {}),
        };
      })
      .filter((item): item is FirstPartyNewsItem => item !== null);
    lastGoodNews = items;
    return { items, freshness: "fresh" };
  } catch (error) {
    logFeed("warn", "First-party news query failed, serving last-good", {
      error: error instanceof Error ? error.message : String(error),
    });
    return {
      items: lastGoodNews ?? [],
      freshness: lastGoodNews ? "stale" : "failed",
    };
  }
}

/** Approved, published, public first-party club events, soonest first.
 *  Imported events (feedSource set) and private events are excluded. */
export async function getFirstPartyEvents(limit = 100): Promise<SyndicationResult<FirstPartyEvent>> {
  const cms = await payload();
  if (!cms) {
    return {
      items: lastGoodEvents ?? [],
      freshness: lastGoodEvents ? "stale" : "failed",
    };
  }
  try {
    const { docs } = await cms.find({
      collection: "events",
      where: {
        and: [
          { status: { equals: "published" } },
          { visibility: { equals: "public" } },
        ],
      },
      sort: "startDate",
      limit,
      depth: 0,
      pagination: false,
    });
    const items = docs
      .filter((doc) => !doc.feedSource) // first-party only: no imported content
      .map((doc): FirstPartyEvent | null => {
        const slug = str(doc.slug) || String(doc.id ?? "");
        const title = str(doc.title);
        const startAt = str(doc.startDate);
        if (!slug || !title || !startAt) return null;
        return {
          slug,
          title,
          summary: str(doc.summary),
          startAt,
          ...(str(doc.endDate) ? { endAt: str(doc.endDate) } : {}),
          timezone: str(doc.timezone) || "Europe/London",
          ...(str(doc.venue) ? { venue: str(doc.venue) } : {}),
          ...(str(doc.bookingUrl) ? { url: str(doc.bookingUrl) } : {}),
          allDay: doc.allDay === true,
          cancelled: doc.cancelled === true,
          ...(str(doc.cancellationNote) ? { cancellationNote: str(doc.cancellationNote) } : {}),
        };
      })
      .filter((item): item is FirstPartyEvent => item !== null);
    lastGoodEvents = items;
    return { items, freshness: "fresh" };
  } catch (error) {
    logFeed("warn", "First-party events query failed, serving last-good", {
      error: error instanceof Error ? error.message : String(error),
    });
    return {
      items: lastGoodEvents ?? [],
      freshness: lastGoodEvents ? "stale" : "failed",
    };
  }
}