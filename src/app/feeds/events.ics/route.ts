import { connection } from "next/server";

import type { ClubEvent } from "@/lib/content/data";
import { upcomingEvents } from "@/lib/content/data";
import { getFirstPartyEvents } from "@/lib/feeds/syndication";
import type { FirstPartyEvent } from "@/lib/feeds/syndication";
import { toIcsDate, toIcsDateNextDay, toIcsUtc } from "@/lib/feeds/time";
import { todayIso } from "@/lib/format";
import { SITE_DOMAIN } from "@/lib/site";

/**
 * /feeds/events.ics — iCalendar feed of first-party club events
 * (§13.7, ADR-0004).
 *
 * Approved, published, PUBLIC first-party club events only; imported
 * external content and private events never appear here. Static
 * first-party EVENTS from the content registry are merged in with the
 * same local-first rule as /whats-on (CMS events win on slug collision),
 * so the feed is never empty while the registry holds upcoming club
 * dates. RFC 5545: UID per event (stable), DTSTAMP at generation time,
 * proper text escaping, cancelled events emitted with STATUS:CANCELLED
 * so clients can remove them. X-Freshness goes stale/failed when the
 * CMS query fails and last-good data is served (§13.6).
 */

/**
 * Static registry event → feed event. Registry dates are calendar dates
 * (YYYY-MM-DD), so they emit as RFC 5545 all-day values.
 */
export function staticEventToFeedEvent(event: ClubEvent): FirstPartyEvent {
  return {
    slug: event.slug,
    title: event.title,
    summary: event.description,
    startAt: event.startsAt,
    ...(event.endsAt ? { endAt: event.endsAt } : {}),
    timezone: "Europe/London",
    ...(event.venue ? { venue: event.venue } : {}),
    ...(event.bookingUrl ? { url: event.bookingUrl } : {}),
    allDay: true,
    cancelled: event.cancelled === true,
  };
}

/**
 * Local-first merge (mirrors /whats-on): CMS events are authoritative;
 * static registry events fill in for slugs the CMS does not serve.
 * Soonest first.
 */
export function mergeFirstPartyEvents(
  cmsEvents: FirstPartyEvent[],
  today: string,
): FirstPartyEvent[] {
  const cmsSlugs = new Set(cmsEvents.map((e) => e.slug));
  const staticEvents = upcomingEvents(today)
    .filter((e) => !cmsSlugs.has(e.slug))
    .map(staticEventToFeedEvent);
  return [...cmsEvents, ...staticEvents].sort((a, b) =>
    a.startAt.localeCompare(b.startAt),
  );
}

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
  await connection(); // per-request rendering; CMS contents change with publication
  const { items: cmsEvents, freshness } = await getFirstPartyEvents();
  // Local-first merge with the static registry (same rule as /whats-on)
  // so the feed is never empty while upcoming club dates exist.
  const events = mergeFirstPartyEvents(cmsEvents, todayIso());
  const now = new Date();
  const dtstamp = toIcsUtc(now.toISOString());

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//Kimbolton Castle Rotary Club//Events Feed//EN`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText("Kimbolton Castle Rotary — Club Events")}`,
    "X-WR-TIMEZONE:Europe/London",
  ];

  for (const event of events) {
    const uid = `${event.slug}@${SITE_DOMAIN}`;
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${escapeIcsText(uid)}`);
    lines.push(`DTSTAMP:${dtstamp}`);
    lines.push("SEQUENCE:0");
    if (event.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${toIcsDate(event.startAt)}`);
      // RFC 5545: all-day DTEND is exclusive — the day after the end date.
      if (event.endAt) lines.push(`DTEND;VALUE=DATE:${toIcsDateNextDay(event.endAt)}`);
    } else {
      lines.push(`DTSTART:${toIcsUtc(event.startAt)}`);
      if (event.endAt) lines.push(`DTEND:${toIcsUtc(event.endAt)}`);
    }
    lines.push(`SUMMARY:${escapeIcsText(event.title)}`);
    if (event.venue) lines.push(`LOCATION:${escapeIcsText(event.venue)}`);
    if (event.url) lines.push(`URL:${escapeIcsText(event.url)}`);
    if (event.cancelled && event.cancellationNote) {
      lines.push(`DESCRIPTION:${escapeIcsText(event.cancellationNote)}`);
    }
    lines.push(`STATUS:${event.cancelled ? "CANCELLED" : "CONFIRMED"}`);
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  const body = lines.map(foldIcsLine).join("\r\n") + "\r\n";

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "X-Freshness": freshness,
    },
  });
}