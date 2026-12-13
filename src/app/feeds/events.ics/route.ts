import { connection } from "next/server";

import { getFeedStore } from "@/jobs/feed-sync";
import type { FeedEvent, StoredEntry } from "@/lib/feeds/schema";
import { toIcsDate, toIcsUtc } from "@/lib/feeds/time";

/**
 * /feeds/events.ics — iCalendar feed of public district events (ADR-0004).
 *
 * RFC 5545: UID per event (stable), DTSTAMP at generation time, SEQUENCE
 * from the store revision, proper text escaping, cancelled events emitted
 * with STATUS:CANCELLED so clients can remove them. Public events only.
 */

const ICS_DOMAIN = "kimboltoncastlerotary.org.uk";

/** RFC 5545 3.3.11 text escaping. */
export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\n|\r/g, "\\n");
}

/** Fold lines longer than 75 octets per RFC 5545 3.1. */
export function foldIcsLine(line: string): string {
  if (line.length <= 75) return line;
  const parts: string[] = [line.slice(0, 75)];
  let rest = line.slice(75);
  while (rest.length > 74) {
    parts.push(` ${rest.slice(0, 74)}`);
    rest = rest.slice(74);
  }
  if (rest.length > 0) parts.push(` ${rest}`);
  return parts.join("\r\n");
}

export async function GET() {
  await connection(); // per-request rendering; store contents change with ingestion
  const store = getFeedStore();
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
    const uid = `${entry.externalId ?? contentHash}@${ICS_DOMAIN}`;
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${escapeIcsText(uid)}`);
    lines.push(`DTSTAMP:${dtstamp}`);
    lines.push(`SEQUENCE:${revision}`);
    if (entry.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${toIcsDate(entry.startAt)}`);
      if (entry.endAt) lines.push(`DTEND;VALUE=DATE:${toIcsDate(entry.endAt)}`);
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

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}