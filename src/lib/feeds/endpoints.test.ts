import { describe, expect, it, vi } from "vitest";

// connection() requires a Next request scope; the routes are unit-tested bare.
vi.mock("next/server", () => ({ connection: async () => {} }));

// Keep route tests DB-free: controllable in-memory syndication seam.
const seam = vi.hoisted(() => ({
  news: [] as {
    slug: string;
    title: string;
    summary: string;
    publishedAt: string;
    url: string;
    author?: string;
  }[],
  events: [] as {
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
  }[],
  newsFreshness: "fresh" as "fresh" | "stale" | "failed",
  eventsFreshness: "fresh" as "fresh" | "stale" | "failed",
}));

vi.mock("@/lib/feeds/syndication", () => ({
  getFirstPartyNews: async () => ({ items: seam.news, freshness: seam.newsFreshness }),
  getFirstPartyEvents: async () => ({ items: seam.events, freshness: seam.eventsFreshness }),
  WIDER_ROTARY_CALENDAR_NOTE: "note",
}));

import { GET as rssGet, mergeFirstPartyNews } from "../../app/rss.xml/route";
import {
  GET as icsGet,
  escapeIcsText,
  foldIcsLine,
  mergeFirstPartyEvents,
} from "../../app/feeds/events.ics/route";
import type { FirstPartyEvent, FirstPartyNewsItem } from "@/lib/feeds/syndication";

function resetSeam() {
  seam.news = [];
  seam.events = [];
  seam.newsFreshness = "fresh";
  seam.eventsFreshness = "fresh";
}

describe("/rss.xml", () => {
  it("serves first-party RSS with correct MIME, stable GUIDs and freshness header", async () => {
    resetSeam();
    seam.news = [
      {
        slug: "club-meeting",
        title: "Club meeting & <test>",
        summary: "Monthly meeting details",
        publishedAt: "2026-12-13T10:00:00.000Z",
        url: "/news/club-meeting",
      },
    ];
    const response = await rssGet();
    expect(response.headers.get("content-type")).toBe("application/rss+xml; charset=utf-8");
    expect(response.headers.get("x-freshness")).toBe("fresh");
    const body = await response.text();
    expect(body).toContain("<rss version=\"2.0\"");
    expect(body).toContain("Club meeting &amp; &lt;test&gt;");
    expect(body).toContain("kimboltoncastlerotary:news:club-meeting");
    expect(body).toContain("<pubDate>Sun, 13 Dec 2026 10:00:00 GMT</pubDate>");
    // First-party attribution on every item.
    expect(body).toContain("Kimbolton Castle Rotary Club</source>");
  });

  it("serves no imported external content (§13.7)", async () => {
    resetSeam();
    // The syndication seam only ever returns first-party news; imported
    // items never reach this route. Assert the channel is first-party.
    const body = await (await rssGet()).text();
    expect(body).toContain("First-party club news");
    expect(body).not.toContain("rotarygbi.org");
  });

  it("merges static club stories so the feed is never empty (§13.7 local-first)", async () => {
    resetSeam();
    // CMS serves no news; the static first-party registry must still
    // populate the feed (same local-first rule as the news hub).
    const body = await (await rssGet()).text();
    expect(body).toContain("<item>");
    expect(body).toContain("Alex Tudor charter night");
    expect(body).toContain("kimboltoncastlerotary:news:alex-tudor-charter-night");
  });

  it("CMS news wins on slug collision in the merge", () => {
    const cms: FirstPartyNewsItem = {
      slug: "alex-tudor-charter-night",
      title: "CMS charter night",
      summary: "",
      publishedAt: "2026-12-01T10:00:00.000Z",
      url: "/news/alex-tudor-charter-night",
    };
    const merged = mergeFirstPartyNews([cms]);
    const story = merged.filter((n) => n.slug === "alex-tudor-charter-night");
    expect(story).toHaveLength(1);
    expect(story[0].title).toBe("CMS charter night");
    // Static-only stories are still appended.
    expect(merged.some((n) => n.slug !== "alex-tudor-charter-night")).toBe(true);
  });

  it("reports stale freshness when last-good data is served (§13.6)", async () => {
    resetSeam();
    seam.newsFreshness = "stale";
    seam.news = [
      {
        slug: "old-story",
        title: "Old story",
        summary: "",
        publishedAt: "2026-12-01T10:00:00.000Z",
        url: "/news/old-story",
      },
    ];
    const response = await rssGet();
    expect(response.headers.get("x-freshness")).toBe("stale");
    expect(await response.text()).toContain("Old story");
  });
});

describe("/feeds/events.ics", () => {
  it("emits first-party events with valid escaping and UTC times", async () => {
    resetSeam();
    seam.events = [
      {
        slug: "christmas-fayre",
        title: "Christmas Fayre; revised",
        summary: "",
        startAt: "2026-12-20T10:00:00.000Z",
        endAt: "2026-12-20T16:00:00.000Z",
        timezone: "Europe/London",
        venue: "Village Hall",
        allDay: false,
        cancelled: false,
      },
    ];
    const response = await icsGet();
    expect(response.headers.get("content-type")).toBe("text/calendar; charset=utf-8");
    const body = await response.text();
    expect(body).toContain("BEGIN:VCALENDAR");
    expect(body).toContain("UID:christmas-fayre@kimboltoncastlerotaryclub.org");
    expect(body).toMatch(/DTSTAMP:\d{8}T\d{6}Z/);
    expect(body).toContain("DTSTART:20261220T100000Z");
    expect(body).toContain("DTEND:20261220T160000Z");
    // Semicolon in the title must be escaped per RFC 5545.
    expect(body).toContain("SUMMARY:Christmas Fayre\\; revised");
    expect(body).toContain("LOCATION:Village Hall");
    expect(body).toContain("STATUS:CONFIRMED");
    expect(body.trimEnd().endsWith("END:VCALENDAR")).toBe(true);
    expect(body).toContain("\r\n");
  });

  it("marks cancelled events STATUS:CANCELLED with the note (§13.4)", async () => {
    resetSeam();
    seam.events = [
      {
        slug: "gone",
        title: "Gone",
        summary: "",
        startAt: "2026-12-21T10:00:00.000Z",
        timezone: "Europe/London",
        allDay: false,
        cancelled: true,
        cancellationNote: "Venue double-booked",
      },
    ];
    const body = await (await icsGet()).text();
    expect(body).toContain("SUMMARY:Gone");
    expect(body).toContain("STATUS:CANCELLED");
    expect(body).toContain("DESCRIPTION:Venue double-booked");
  });

  it("serves no imported or private events (§13.7)", async () => {
    resetSeam();
    // Seam returns first-party public events only; imported/private are
    // filtered upstream. Assert the calendar name is club-only.
    const body = await (await icsGet()).text();
    expect(body).toContain("X-WR-CALNAME:Kimbolton Castle Rotary — Club Events");
    expect(body).not.toContain("rotary-ribi.org");
  });

  it("merges static registry events so the feed is never empty (§13.7 local-first)", async () => {
    resetSeam();
    // CMS serves nothing; the static first-party registry must still
    // populate the calendar (same local-first rule as /whats-on).
    const body = await (await icsGet()).text();
    expect(body).toContain("BEGIN:VEVENT");
    expect(body).toContain("Country Fayre & Classic Car Show");
    expect(body).toContain("DTSTART;VALUE=DATE:");
  });

  it("CMS events win on slug collision in the merge", () => {
    const cms: FirstPartyEvent = {
      slug: "weekly-meeting",
      title: "CMS weekly meeting",
      summary: "",
      startAt: "2026-12-17T19:00:00.000Z",
      timezone: "Europe/London",
      allDay: false,
      cancelled: false,
    };
    const merged = mergeFirstPartyEvents([cms], "2026-12-14");
    const meeting = merged.filter((e) => e.slug === "weekly-meeting");
    expect(meeting).toHaveLength(1);
    expect(meeting[0].title).toBe("CMS weekly meeting");
    // Static-only events are still appended.
    expect(merged.some((e) => e.slug === "country-fayre-2027")).toBe(true);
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