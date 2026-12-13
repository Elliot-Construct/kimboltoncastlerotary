import { describe, expect, it } from "vitest";

import { InMemoryFeedStore, safeUpsert } from "./store";
import { makeNewsItem } from "./adapter";
import type { FeedEvent } from "./schema";

const now = new Date("2026-12-13T12:00:00Z");

function newsItem(overrides: Partial<ReturnType<typeof makeNewsItem>> = {}) {
  const item = makeNewsItem({
    source: "rotary-gbi",
    title: "Fresh item",
    url: "https://www.rotarygbi.org/news/fresh",
    publishedAt: "2026-12-13T10:00:00Z",
    externalId: "ext-1",
  });
  if (!item) throw new Error("fixture item failed to build");
  return { ...item, ...overrides };
}

describe("InMemoryFeedStore idempotent upsert", () => {
  it("inserts a fresh item", async () => {
    const store = new InMemoryFeedStore();
    const result = await store.upsert(newsItem(), now);
    expect(result.action).toBe("inserted");
    expect(result.revision).toBe(0);
    const stored = await store.get(result.identityKey);
    expect(stored?.entry.title).toBe("Fresh item");
    expect(stored?.firstSeenAt).toBe(now.toISOString());
  });

  it("treats a duplicate re-ingestion as unchanged", async () => {
    const store = new InMemoryFeedStore();
    const first = await store.upsert(newsItem(), now);
    const second = await store.upsert(newsItem(), new Date("2026-12-13T13:00:00Z"));
    expect(second.action).toBe("unchanged");
    expect(second.revision).toBe(first.revision);
    const stored = await store.get(first.identityKey);
    // lastSeenAt must not move on an unchanged duplicate.
    expect(stored?.lastSeenAt).toBe(now.toISOString());
  });

  it("updates when content changes, bumping revision", async () => {
    const store = new InMemoryFeedStore();
    const first = await store.upsert(newsItem(), now);
    const updated = await store.upsert(
      newsItem({ title: "Fresh item (corrected)" }),
      new Date("2026-12-13T14:00:00Z"),
    );
    expect(updated.action).toBe("updated");
    expect(updated.revision).toBe(first.revision + 1);
    expect(updated.identityKey).toBe(first.identityKey);
    const stored = await store.get(first.identityKey);
    expect(stored?.entry.title).toBe("Fresh item (corrected)");
    expect(stored?.firstSeenAt).toBe(now.toISOString());
    expect(stored?.lastSeenAt).toBe("2026-12-13T14:00:00.000Z");
  });

  it("falls back to content hash as identity when externalId is absent", async () => {
    const store = new InMemoryFeedStore();
    const withoutId = newsItem();
    delete (withoutId as { externalId?: string }).externalId;
    const first = await store.upsert(withoutId, now);
    expect(first.identityKey).toMatch(/^rotary-gbi:hash:[0-9a-f]{64}$/);
    // Same content again -> unchanged via hash identity.
    const again = await store.upsert(withoutId, now);
    expect(again.action).toBe("unchanged");
    // Different content -> new identity, not an update of the old one.
    const changed = await store.upsert({ ...withoutId, title: "Different" }, now);
    expect(changed.action).toBe("inserted");
    expect(changed.identityKey).not.toBe(first.identityKey);
  });

  it("wraps store failures in FeedStoreError", async () => {
    const broken = {
      upsert: () => Promise.reject(new Error("db down")),
      get: () => Promise.resolve(undefined),
      listAll: () => Promise.resolve([]),
      listBySource: () => Promise.resolve([]),
    };
    await expect(safeUpsert(broken, newsItem(), now)).rejects.toMatchObject({
      code: "FEED_STORE_ERROR",
    });
  });

  it("lists by source", async () => {
    const store = new InMemoryFeedStore();
    await store.upsert(newsItem(), now);
    const event: FeedEvent = {
      kind: "event",
      source: "district-1070-calendar",
      title: "District meeting",
      url: "https://rotary-ribi.org/districts/page.php?PgID=1",
      publishedAt: now.toISOString(),
      startAt: now.toISOString(),
      allDay: false,
      visibility: "public",
      cancelled: false,
    };
    await store.upsert(event, now);
    const district = await store.listBySource("district-1070-calendar");
    expect(district).toHaveLength(1);
    expect(district[0]?.entry.title).toBe("District meeting");
  });
});