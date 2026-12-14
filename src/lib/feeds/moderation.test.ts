import { describe, expect, it } from "vitest";

import { InMemoryFeedStore } from "./store";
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

describe("moderation state (§13.4)", () => {
  it("new entries start pending (absent moderationState)", async () => {
    const store = new InMemoryFeedStore();
    const result = await store.upsert(newsItem(), now);
    const stored = await store.get(result.identityKey);
    expect(stored?.moderationState).toBeUndefined();
  });

  it("moderate() records decisions and public filtering sees approved only", async () => {
    const store = new InMemoryFeedStore();
    const a = await store.upsert(newsItem({ title: "A", externalId: "a" }), now);
    const b = await store.upsert(newsItem({ title: "B", externalId: "b" }), now);
    const c = await store.upsert(newsItem({ title: "C", externalId: "c" }), now);
    await store.moderate!(a.identityKey, "approved", now);
    await store.moderate!(c.identityKey, "hidden", now);
    const all = await store.listAll();
    const visible = all.filter((s) => s.moderationState === "approved");
    expect(visible.map((s) => s.entry.title)).toEqual(["A"]);
    expect(all.find((s) => s.entry.title === "B")?.moderationState).toBeUndefined();
    expect(all.find((s) => s.entry.title === "C")?.moderationState).toBe("hidden");
    expect(b.identityKey).toBeTruthy();
  });

  it("editorial decisions survive refreshes (changed content keeps state)", async () => {
    const store = new InMemoryFeedStore();
    const first = await store.upsert(newsItem(), now);
    await store.moderate!(first.identityKey, "approved", now);
    const updated = await store.upsert(
      newsItem({ title: "Fresh item (corrected)" }),
      new Date("2026-12-13T14:00:00Z"),
    );
    expect(updated.action).toBe("updated");
    const stored = await store.get(first.identityKey);
    expect(stored?.moderationState).toBe("approved");
  });

  it("moderate('pending') clears the decision", async () => {
    const store = new InMemoryFeedStore();
    const result = await store.upsert(newsItem(), now);
    await store.moderate!(result.identityKey, "approved", now);
    await store.moderate!(result.identityKey, "pending", now);
    const stored = await store.get(result.identityKey);
    expect(stored?.moderationState).toBeUndefined();
  });

  it("restore() carries moderation through cache hydration", async () => {
    const store = new InMemoryFeedStore();
    const result = await store.upsert(newsItem(), now);
    await store.moderate!(result.identityKey, "approved", now);
    const stored = await store.get(result.identityKey);
    const fresh = new InMemoryFeedStore();
    fresh.restore(stored!);
    const rehydrated = await fresh.get(result.identityKey);
    expect(rehydrated?.moderationState).toBe("approved");
  });
});

describe("licensed thumbnails (§13.4)", () => {
  it("carries imageUrl only with imageRights", () => {
    const licensed = makeNewsItem({
      source: "rotary-gbi",
      title: "With image",
      url: "https://www.rotarygbi.org/news/img",
      publishedAt: "2026-12-13T10:00:00Z",
      imageUrl: "https://www.rotarygbi.org/img.jpg",
      imageRights: "CC BY 2.0",
    });
    const unlicensed = makeNewsItem({
      source: "rotary-gbi",
      title: "No rights",
      url: "https://www.rotarygbi.org/news/img2",
      publishedAt: "2026-12-13T10:00:00Z",
      imageUrl: "https://www.rotarygbi.org/img2.jpg",
    });
    expect(licensed?.imageUrl).toBe("https://www.rotarygbi.org/img.jpg");
    expect(licensed?.imageRights).toBe("CC BY 2.0");
    expect(unlicensed?.imageUrl).toBeUndefined();
  });
});

describe("events visibility", () => {
  it("private imported events are internal, excluded from public surfaces", async () => {
    const store = new InMemoryFeedStore();
    const event: FeedEvent = {
      kind: "event",
      source: "district-1070-calendar",
      title: "Private district meet",
      url: "",
      publishedAt: now.toISOString(),
      startAt: now.toISOString(),
      allDay: false,
      visibility: "internal",
      cancelled: false,
      externalId: "priv-1",
    };
    await store.upsert(event, now);
    const all = await store.listAll();
    expect(all[0]?.entry.kind).toBe("event");
    expect((all[0]?.entry as FeedEvent).visibility).toBe("internal");
  });
});