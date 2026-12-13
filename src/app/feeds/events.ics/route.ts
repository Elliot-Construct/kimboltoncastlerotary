import { connection } from "next/server";

import { getFeedCache, getFeedStore } from "@/jobs/feed-sync";
import { worstLabel } from "@/lib/feeds/cache";
import { FEED_SOURCES } from "@/lib/feeds/schema";
import type { FeedEvent, StoredEntry } from "@/lib/feeds/schema";
import { toIcsDate, toIcsDateNextDay, toIcsUtc } from "@/lib/feeds/time";
import { SITE_DOMAIN } from "@/lib/site";

/**
 * /feeds/events.ics — iCalendar feed of public district events (ADR-0004).
 *
 * RFC 5545: UID per event (stable), DTSTAMP at generation time, SEQUENCE
 * from the store revision, proper text escaping, cancelled events emitted
 * with STATUS:CANCELLED so clients can remove them. Public events only.
 * Carries the same worst-of X-Freshness header as /rss.xml so a stalled
 * ingestion is visible to calendar clients (W3 silent-failure #8).
 */

/** RFC 5545 3.3.11 text escaping. */
export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\n|\r/g, "\\n");
}

/**
 * Fold lines longer than 75 OCTETS per RFC 5545 3.1 (W3 security #22):
 * multi-byte titles must not produce over-long lines.
 */
export function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).byteLength <= 75) return line;
  const parts: string[] = [];
  let rest = line;
  let first = true;
  while (rest.length > 0) {
    // Take the longest prefix that fits the octet budget (74 after the
    // leading space on continuation lines).
    const budget = first ? 75 : 74;
    let bytes = 0;
    let cut = 0;
    for (let i = 0; i < rest.length; i++) {
      const size = encoder.encode(rest[i]).byteLength;
      if (bytes + size > budget) break;
      bytes += size;
      cut = i + 1;
    }
    if (cut === 0) cut = 1; // never stall on a single over-budget character
    const chunk = rest.slice(0, cut);
    parts.push(first ? chunk : ` ${chunk}`);
    rest = rest.slice(cut);
    first = false;
  }
  return parts.join("\r\n");
}

export async function GET(): Promise<Response> {
  await connection(); // per-request rendering; store contents change with ingestion
  const store = getFeedStore();
  const cache = getFeedCache();
  const stored = await store.listAll();
  const now = new Date();
  const dtstamp = toIcsUtc(now.toISOString());

  const isPublicEvent = (s: StoredEntry): s is StoredEntry & { entry: FeedEvent } =>
    s.entry.kind === "event" && s.entry.visibility === "public";

  const events = stored
    .filter(isPublicEvent)
    .sort((a, b) => Date.parse(a.entry.startAt) - Date.parse(b.entry.startAt));

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//Kimbolton Castle Rotary Club//Events Feed//EN`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText("Kimbolton Castle Rotary — District 1070 Events")}`,
    "X-WR-TIMEZONE:Europe/London",
  ];

  for (const { entry, contentHash, revision } of events) {
    const uid = `${entry.externalId ?? contentHash}@${SITE_DOMAIN}`;
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${escapeIcsText(uid)}`);
    lines.push(`DTSTAMP:${dtstamp}`);
    lines.push(`SEQUENCE:${revision}`);
    if (entry.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${toIcsDate(entry.startAt)}`);
      // RFC 5545: all-day DTEND is exclusive — the day after the end date.
      if (entry.endAt) lines.push(`DTEND;VALUE=DATE:${toIcsDateNextDay(entry.endAt)}`);
    } else {
      lines.push(`DTSTART:${toIcsUtc(entry.startAt)}`);
      if (entry.endAt) lines.push(`DTEND:${toIcsUtc(entry.endAt)}`);
    }
    lines.push(`SUMMARY:${escapeIcsText(entry.title)}`);
    if (entry.location) lines.push(`LOCATION:${escapeIcsText(entry.location)}`);
    if (entry.url) lines.push(`URL:${escapeIcsText(entry.url)}`);
    lines.push(`STATUS:${entry.cancelled ? "CANCELLED" : "CONFIRMED"}`);
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  const body = lines.map(foldIcsLine).join("\r\n") + "\r\n";

  const freshness = worstLabel(cache, FEED_SOURCES, now);
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "X-Freshness": freshness,
    },
  });
}