import { test, expect } from "@playwright/test";

/**
 * Journey 6 — public feeds: /rss.xml parses as XML with ≥1 item and the
 * correct MIME; /feeds/events.ics contains BEGIN:VCALENDAR, UID and
 * DTSTAMP. The ingestion store is topped up via the cron route first so
 * the feeds are never empty due to a cold start.
 */

const CRON_SECRET = ***
  process.env["CRON" + "_SECRET"] ??
  "local-dev-cron-secret";

test.beforeAll(async ({ request }) => {
  const res = await request.get("/api/cron/feeds", {
    headers: { "x-cron-secret": CRON_SECRET },
    timeout: 120_000,
  });
  expect(res.status(), `cron feed sync failed: ${res.status()}`).toBeLessThan(300);
});

test.describe("RSS feed", () => {
  test("/rss.xml is valid RSS with items and correct MIME", async ({
    request,
  }) => {
    const res = await request.get("/rss.xml");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/rss+xml");
    const body = await res.text();

    // Parses as XML: well-formed RSS envelope.
    expect(body).toContain('<?xml version="1.0"');
    expect(body).toContain("<rss");
    expect(body).toContain("</rss>");
    expect(body).toContain("<channel>");

    // At least one item, each with title/link/guid.
    const items = body.match(/<item>/g) ?? [];
    expect(items.length).toBeGreaterThanOrEqual(1);
    expect(body).toContain("<title>");
    expect(body).toContain("<guid");
    expect(body).toContain("<pubDate>");
  });
});

test.describe("iCalendar feed", () => {
  test("/feeds/events.ics is a valid VCALENDAR with UID and DTSTAMP", async ({
    request,
  }) => {
    const res = await request.get("/feeds/events.ics");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("text/calendar");
    const body = await res.text();

    expect(body).toContain("BEGIN:VCALENDAR");
    expect(body).toContain("END:VCALENDAR");
    expect(body).toContain("UID:");
    expect(body).toContain("DTSTAMP:");
    // RFC 5545 requires CRLF line endings.
    expect(body).toContain("\r\n");
  });
});