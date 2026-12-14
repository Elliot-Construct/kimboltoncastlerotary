import { describe, expect, it } from "vitest";

import {
  PayloadFeedStore,
  storedFromEventDoc,
  storedFromImportedItem,
  type PayloadDoc,
  type PayloadLike,
} from "./payload-store";
import { InMemoryFeedStore } from "./store";
import { makeNewsItem } from "./adapter";
import type { FeedEvent } from "./schema";

const now = new Date("2026-12-13T12:00:00Z");

function newsItem(title = "Durable item", externalId = "dur-1") {
  const item = makeNewsItem({
    source: "rotary-gbi",
    title,
    url: "https://www.rotarygbi.org/news/durable",
    publishedAt: "2026-12-13T10:00:00Z",
    externalId,
  });
  if (!item) throw new Error("fixture failed");
  return item;
}

/** Minimal in-memory Payload double. */
function fakePayload(overrides: Partial<PayloadLike> = {}): PayloadLike & {
  docs: { collection: string; data: PayloadDoc }[];
  failCreate: boolean;
} {
  const ctrl = {
    docs: [] as { collection: string; data: PayloadDoc }[],
    failCreate: false,
    nextId: 1,
  };
  // The closures read through `api` so tests can flip flags on the
  // returned object (Object.assign would copy, not link).
  const api = {} as PayloadLike & typeof ctrl;
  const impl: PayloadLike = {
    async find({ collection, where }) {
      let docs = api.docs.filter((d) => d.collection === collection).map((d) => d.data);
      if (where && typeof where === "object" && "and" in where) {
        const conditions = (where as { and: Record<string, { equals: unknown }>[] }).and;
        docs = docs.filter((doc) =>
          conditions.every((c) => {
            const [[field, cond]] = Object.entries(c);
            return doc[field] === cond.equals;
          }),
        );
      }
      return { docs };
    },
    async create({ collection, data }) {
      if (api.failCreate) throw new Error("db down");
      const doc = { ...data, id: api.nextId++ };
      api.docs.push({ collection, data: doc });
      return doc;
    },
    async update({ collection, id, data }) {
      const entry = api.docs.find((d) => d.collection === collection && d.data.id === id);
      if (!entry) throw new Error("not found");
      entry.data = { ...entry.data, ...data };
      return entry.data;
    },
  };
  Object.assign(api, impl, ctrl, overrides);
  return api;
}

describe("PayloadFeedStore durability (§13.6)", () => {
  it("a failed DB write is not reported as success and retries next run", async () => {
    const payload = fakePayload();
    payload.failCreate = true;
    const store = new PayloadFeedStore(new InMemoryFeedStore(), async () => payload);
    await expect(store.upsert(newsItem(), now)).rejects.toMatchObject({
      code: "FEED_STORE_ERROR",
    });
    // Repair the DB; the queued identity must re-persist on the next upsert
    // even though the in-memory content is unchanged.
    payload.failCreate = false;
    const result = await store.upsert(newsItem(), now);
    expect(result.action).toBe("unchanged");
    expect(payload.docs.some((d) => d.collection === "imported-items")).toBe(true);
  });

  it("persists news with moderation review and preserves it across refreshes", async () => {
    const payload = fakePayload();
    const store = new PayloadFeedStore(new InMemoryFeedStore(), async () => payload);
    await store.upsert(newsItem(), now);
    const doc = payload.docs.find((d) => d.collection === "imported-items")!.data;
    expect(doc.moderationState).toBe("review");
    // Editorial approval, then a content refresh: state must survive.
    await store.moderate!("rotary-gbi:dur-1", "approved", now);
    const updated = payload.docs.find((d) => d.collection === "imported-items")!.data;
    expect(updated.moderationState).toBe("approved");
    await store.upsert(newsItem("Durable item (corrected)"), new Date("2026-12-13T13:00:00Z"));
    const after = payload.docs.find((d) => d.collection === "imported-items")!.data;
    expect(after.moderationState).toBe("approved");
    expect(after.title).toBe("Durable item (corrected)");
  });

  it("rehydrates moderation state on cold start (restart recovery)", async () => {
    const payload = fakePayload();
    const store = new PayloadFeedStore(new InMemoryFeedStore(), async () => payload);
    await store.upsert(newsItem(), now);
    await store.moderate!("rotary-gbi:dur-1", "approved", now);
    // Simulate a restart: fresh store over the same payload.
    const restarted = new PayloadFeedStore(new InMemoryFeedStore(), async () => payload);
    const stored = await restarted.get("rotary-gbi:dur-1");
    expect(stored?.moderationState).toBe("approved");
    expect(stored?.entry.title).toBe("Durable item");
  });

  it("persists imported events as draft and preserves status on refresh", async () => {
    const payload = fakePayload();
    const store = new PayloadFeedStore(new InMemoryFeedStore(), async () => payload);
    const event: FeedEvent = {
      kind: "event",
      source: "district-1070-calendar",
      title: "District meeting",
      url: "https://rotary-ribi.org/districts/page.php?PgID=1",
      publishedAt: now.toISOString(),
      startAt: "2027-01-10T10:00:00.000Z",
      allDay: false,
      visibility: "public",
      cancelled: false,
      externalId: "evt-1",
    };
    await store.upsert(event, now);
    let doc = payload.docs.find((d) => d.collection === "events")!.data;
    expect(doc.status).toBe("draft");
    // Editor publishes it; a refresh must not reset to draft.
    await payload.update({ collection: "events", id: doc.id as number, data: { status: "published" } });
    await store.upsert({ ...event, title: "District meeting (amended)" }, new Date("2026-12-13T13:00:00Z"));
    doc = payload.docs.find((d) => d.collection === "events")!.data;
    expect(doc.status).toBe("published");
    expect(doc.title).toBe("District meeting (amended)");
  });
});

describe("rehydration helpers", () => {
  it("storedFromImportedItem maps moderationState and drops unlicensed images", () => {
    const doc: PayloadDoc = {
      feedSource: "rotary-gbi",
      title: "T",
      canonicalUrl: "https://www.rotarygbi.org/x",
      publishedAtSource: "2026-12-13T10:00:00Z",
      externalId: "x1",
      contentHash: "a".repeat(64),
      moderationState: "approved",
      imageUrl: "https://www.rotarygbi.org/x.jpg", // no rights
    };
    const stored = storedFromImportedItem(doc)!;
    expect(stored.moderationState).toBe("approved");
    expect(stored.entry.imageUrl).toBeUndefined();
  });

  it("storedFromEventDoc maps published+public to approved, private to hidden", () => {
    const base: PayloadDoc = {
      feedSource: "district-1070-calendar",
      title: "T",
      startDate: "2027-01-10T10:00:00Z",
      contentHash: "b".repeat(64),
      externalId: "e1",
    };
    expect(storedFromEventDoc({ ...base, status: "published", visibility: "public" })?.moderationState).toBe("approved");
    expect(storedFromEventDoc({ ...base, status: "draft", visibility: "private" })?.moderationState).toBe("hidden");
    expect(storedFromEventDoc({ ...base, status: "draft", visibility: "public" })?.moderationState).toBeUndefined();
    const privateDoc = storedFromEventDoc({ ...base, status: "published", visibility: "private" });
    expect((privateDoc?.entry as FeedEvent).visibility).toBe("internal");
  });
});