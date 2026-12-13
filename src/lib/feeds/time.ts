/**
 * Time normalisation (ADR-0004): store UTC, display Europe/London.
 *
 * The district calendar emits naive local datetimes ("2026-01-02T17:00:00")
 * which are District-local wall time; the club and district are both in
 * Europe/London, so naive timestamps are interpreted in that zone.
 */

export const DISPLAY_TIME_ZONE = "Europe/London";

const londonDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: DISPLAY_TIME_ZONE,
  year: "numeric",
  month: "short",
  day: "numeric",
});

const londonTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: DISPLAY_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** Offset (minutes east of UTC) of `timeZone` at the given instant. */
function zoneOffsetMinutes(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(instant);
  const get = (type: string): number => {
    const value = Number(parts.find((p) => p.type === type)?.value);
    if (Number.isNaN(value)) {
      // Untrusted-input boundary: a missing part must not propagate NaN
      // silently through Date.UTC (W3 TS review M9).
      throw new Error(`Intl.DateTimeFormat missing ${type} for zone ${timeZone}`);
    }
    return value;
  };
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour") === 24 ? 0 : get("hour"),
    get("minute"),
    get("second"),
  );
  return Math.round((asUtc - instant.getTime()) / 60_000);
}

/**
 * Interpret a naive local datetime string ("YYYY-MM-DDTHH:mm:ss") in
 * `timeZone` and return the UTC instant as ISO-8601.
 * Timestamps that already carry a zone designator pass through unchanged.
 */
export function toUtcIso(
  naiveLocal: string,
  timeZone: string = DISPLAY_TIME_ZONE,
): string {
  const trimmed = naiveLocal.trim();
  if (/Z$|[+-]\d{2}:?\d{2}$/.test(trimmed)) {
    return new Date(trimmed).toISOString();
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(
    trimmed,
  );
  if (!match) {
    throw new Error(`Unparseable timestamp: ${naiveLocal}`);
  }
  const [, year, month, day, hour = "0", minute = "0", second = "0"] = match;
  const wallClockUtc = Date.UTC(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
  );
  // Two-pass: the offset depends on the instant, and DST flips it.
  const firstGuess = new Date(wallClockUtc);
  const offset = zoneOffsetMinutes(firstGuess, timeZone);
  const corrected = new Date(wallClockUtc - offset * 60_000);
  const secondOffset = zoneOffsetMinutes(corrected, timeZone);
  if (secondOffset !== offset) {
    return new Date(wallClockUtc - secondOffset * 60_000).toISOString();
  }
  return corrected.toISOString();
}

/** "17 Dec 2025, 19:00" in Europe/London — for RSS descriptions and logs. */
export function formatLondon(isoUtc: string): string {
  const instant = new Date(isoUtc);
  return `${londonDateFormatter.format(instant)}, ${londonTimeFormatter.format(instant)}`;
}

/** RFC 822 date (RSS pubDate) from a UTC ISO string. */
export function toRfc822(isoUtc: string): string {
  return new Date(isoUtc).toUTCString();
}

/** ICS timestamp: UTC basic format, e.g. 20260102T170000Z. */
export function toIcsUtc(isoUtc: string): string {
  return isoUtc.replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

/** ICS date-only value for all-day events, e.g. 20260102 (London calendar date). */
export function toIcsDate(isoUtc: string): string {
  const londonParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: DISPLAY_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(isoUtc));
  const get = (type: string) => londonParts.find((p) => p.type === type)?.value ?? "01";
  return `${get("year")}${get("month")}${get("day")}`;
}

/**
 * ICS date-only value for the day AFTER `isoUtc` in London — RFC 5545
 * all-day DTEND is exclusive (W3 code-review m7).
 */
export function toIcsDateNextDay(isoUtc: string): string {
  const next = new Date(new Date(isoUtc).getTime() + 24 * 60 * 60 * 1000);
  return toIcsDate(next.toISOString());
}