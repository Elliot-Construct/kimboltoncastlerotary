import { describe, expect, it, vi } from "vitest";

// connection() requires a Next request scope; the routes are unit-tested bare.
vi.mock("next/server", () => ({ connection: async () => {} }));
// Keep route tests DB-free: in-memory store + cache instead of Payload-backed.
vi.mock("@/jobs/feed-sync", async () => {
  const { InMemoryFeedStore } = await import("@/lib/feeds/store");
  const { LastGoodCache } = await import("@/lib/feeds/cache");
  let store: InstanceType<typeof InMemoryFeedStore> | undefined;
  let cache: InstanceType<typeof LastGoodCache> | undefined;
  return { getFeedStore: () => (store ??= new InMemoryFeedStore()), getFeedCache: () => (cache ??= new LastGoodCache()) };
});

import { GET as rssGet } from "../../app/rss.xml/route";
import { GET as icsGet, escapeIcsText, foldIcsLine } from "../../app/feeds/events.ics/route";
import { getFeedStore } from "@/jobs/feed-sync";
import { makeNewsItem } from "./adapter";
import type { FeedEvent } from "./schema";

function event(overrides: Partial<FeedEvent> = {}): FeedEvent {
  return {
    kind: "event",
    source: "district-1070-calendar",
    title: "DG Continuity Meeting",
    url: "https://rotary-ribi.org/districts/page.php?PgID=965115&DistrictNo=1070",
    publishedAt: "2026-01-02T16:00:00.000Z",
    startAt: "2026-01-02T17:00:00.000Z",
    endAt: "2026-01-02T18:00:00.000Z",
    allDay: false,
    visibility: "public",
    cancelled: false,
    externalId: "page.php?PgID=965115&DistrictNo=1070",
    ...overrides,
  };
}

describe("/rss.xml", () => {
  it("serves RSS with correct MIME, stable GUIDs and freshness header", async () => {
    const store = getFeedStore();
    const item = makeNewsItem({
      source: "rotary-gbi",
      title: "RSS route item & <test>",
      url: "https://www.rotarygbi.org/news/rss-route",
      publishedAt: "2026-12-13T10:00:00Z",
      externalId: "rss-route-1",
    })!;
    await store.upsert(item, new Date("2026-12-13T12:00:00Z"));

    const response = await rssGet();
    expect(response.headers.get("content-type")).toBe("application/rss+xml; charset=utf-8");
    expect(response.headers.get("x-freshness")).toBeTruthy();
    const body = await response.text();
    expect(body).toContain("<rss version=\"2.0\"");
    expect(body).toContain("RSS route item &amp; &lt;test&gt;");
    expect(body).toContain("kimboltoncastlerotary:rotary-gbi:rss-route-1");
    expect(body).toContain("<pubDate>Sun, 13 Dec 2026 10:00:00 GMT</pubDate>");
  });

  it("excludes cancelled events", async () => {
    const store = getFeedStore();
    await store.upsert(
      event({ title: "Cancelled outing", cancelled: true, externalId: "cancelled-1" }),
      new Date("2026-12-13T12:00:00Z"),
    );
    const body = await (await rssGet()).text();
    expect(body).not.toContain("Cancelled outing");
  });
});

describe("/feeds/events.ics", () => {
  it("emits UID/DTSTAMP/SEQUENCE with valid escaping and UTC times", async () => {
    const store = getFeedStore();
    await store.upsert(event(), new Date("2026-12-13T12:00:00Z"));
    // Second identical upsert keeps revision 0; change it to bump SEQUENCE.
    await store.upsert(event({ title: "DG Continuity Meeting; revised" }), new Date("2026-12-13T12:30:00Z"));

    const response = await icsGet();
    expect(response.headers.get("content-type")).toBe("text/calendar; charset=utf-8");
    const body = await response.text();
    expect(body).toContain("BEGIN:VCALENDAR");
    expect(body).toContain("UID:page.php?PgID=965115&DistrictNo=1070@kimboltoncastlerotaryclub.org");
    expect(body).toMatch(/DTSTAMP:\d{8}T\d{6}Z/);
    expect(body).toContain("SEQUENCE:1");
    expect(body).toContain("DTSTART:20260102T170000Z");
    expect(body).toContain("DTEND:20260102T180000Z");
    // Semicolon in the title must be escaped per RFC 5545.
    expect(body).toContain("SUMMARY:DG Continuity Meeting\\; revised");
    expect(body).toContain("STATUS:CONFIRMED");
    expect(body.trimEnd().endsWith("END:VCALENDAR")).toBe(true);
    // CRLF line endings throughout.
    expect(body).toContain("\r\n");
  });

  it("marks cancelled events STATUS:CANCELLED and skips internal events", async () => {
    const store = getFeedStore();
    await store.upsert(event({ title: "Gone", cancelled: true, externalId: "ics-cancelled" }), new Date());
    await store.upsert(event({ title: "Secret", visibility: "internal", externalId: "ics-internal" }), new Date());
    const body = await (await icsGet()).text();
    expect(body).toContain("SUMMARY:Gone");
    expect(body).toContain("STATUS:CANCELLED");
    expect(body).not.toContain("SUMMARY:Secret");
  });

  it("escapes ICS text per RFC 5545", () => {
    expect(escapeIcsText("a\\b;c,d\ne")).toBe("a\\\\b\\;c\\,d\\ne");
  });

  it("folds long lines at 75 octets", () => {
    const folded = foldIcsLine("X".repeat(200));
    for (const line of folded.split("\r\n")) {
      expect(line.length).toBeLessThanOrEqual(75);
    }
  });
});