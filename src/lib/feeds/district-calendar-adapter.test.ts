import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  createDistrictCalendarAdapter,
  extractEventsArray,
  jsArrayToJson,
  parseDistrictCalendar,
} from "./district-calendar-adapter";
import { FeedParseError } from "./errors";
import type { FeedEvent } from "./schema";

const fixture = (name: string) =>
  readFileSync(fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url)), "utf8");

describe("district calendar adapter", () => {
  it("parses the sample page: titled events only, background overlay skipped", () => {
    const entries = parseDistrictCalendar(
      fixture("district-calendar-sample.html"),
      "district-1070-calendar",
    );
    expect(entries).toHaveLength(3);
    const titles = entries.map((e) => (e as FeedEvent).title);
    expect(titles).toEqual(["Membership Drop-in", "DG Continuity Meeting", "All-day Rotary Day"]);
  });

  it("normalises naive local start times to UTC instants", () => {
    const entries = parseDistrictCalendar(
      fixture("district-calendar-sample.html"),
      "district-1070-calendar",
    );
    const dropIn = entries[0] as FeedEvent;
    // 2025-12-17T19:00 local (GMT, UTC+0) -> 19:00Z
    expect(dropIn.startAt).toBe("2025-12-17T19:00:00.000Z");
    expect(dropIn.endAt).toBe("2025-12-17T21:00:00.000Z");
    const dg = entries[1] as FeedEvent;
    // 2026-01-02T17:00 local (GMT) -> 17:00Z
    expect(dg.startAt).toBe("2026-01-02T17:00:00.000Z");
  });

  it("flags date-only events as all-day", () => {
    const entries = parseDistrictCalendar(
      fixture("district-calendar-sample.html"),
      "district-1070-calendar",
    );
    const allDay = entries[2] as FeedEvent;
    expect(allDay.allDay).toBe(true);
    // 2026-06-20 midnight London is BST (UTC+1) -> 23:00Z the day before.
    expect(allDay.startAt).toBe("2026-06-19T23:00:00.000Z");
  });

  it("resolves relative event URLs against the district site", () => {
    const entries = parseDistrictCalendar(
      fixture("district-calendar-sample.html"),
      "district-1070-calendar",
    );
    expect((entries[0] as FeedEvent).url).toBe(
      "https://rotary-ribi.org/districts/page.php?PgID=986719&DistrictNo=1070",
    );
  });

  it("parses the live 268-event fixture", () => {
    const arrayText = readFileSync(
      fileURLToPath(new URL("./fixtures/district-calendar-events.txt", import.meta.url)),
      "utf8",
    );
    const html = `<script>events: [${arrayText}]</script>`;
    const entries = parseDistrictCalendar(html, "district-1070-calendar");
    expect(entries).toHaveLength(268);
    for (const entry of entries) {
      expect(entry.kind).toBe("event");
      expect(Number.isNaN(Date.parse(entry.publishedAt))).toBe(false);
      expect((entry as FeedEvent).startAt).toBeTruthy();
    }
  });

  it("throws FeedParseError when the events array is missing", () => {
    expect(() => extractEventsArray("<html>no events here</html>")).toThrow(FeedParseError);
  });

  it("throws FeedParseError on a malformed array body", () => {
    const html = "<script>events: [ { title: 'x', start: ] </script>";
    expect(() => parseDistrictCalendar(html, "district-1070-calendar")).toThrow(FeedParseError);
  });

  it("converts JS literal syntax to JSON (unquoted keys, single quotes, trailing commas)", () => {
    const json = `[${jsArrayToJson(
      `{ title: "a", start: 'b', }, { title: "c", start: 'd',} `,
    )}]`;
    expect(JSON.parse(json)).toEqual([
      { title: "a", start: "b" },
      { title: "c", start: "d" },
    ]);
  });

  it("adapter fetches and parses through stubbed fetch", async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (() =>
      Promise.resolve(
        new Response(fixture("district-calendar-sample.html"), { status: 200 }),
      )) as typeof fetch;
    try {
      const adapter = createDistrictCalendarAdapter();
      const entries = await adapter.fetch();
      expect(entries).toHaveLength(3);
      expect(adapter.source).toBe("district-1070-calendar");
    } finally {
      globalThis.fetch = original;
    }
  });
});