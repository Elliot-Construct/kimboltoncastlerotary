import { FeedParseError } from "./errors";
import type { FeedEntry, FeedSource } from "./schema";
import { makeEvent, type FeedAdapter, type FetchStats } from "./adapter";
import { fetchFeed, type FeedHttpRequestOptions } from "./http";
import { logFeed } from "./log";

/**
 * District 1070 calendar adapter (ADR-0004, source-registry row 3).
 *
 * calendar.php?DistrictNo=1070 embeds the FullCalendar event array as a JS
 * object-literal inside a <script> block — not JSON: unquoted keys,
 * single-quoted strings, trailing commas, mixed whitespace. We bracket-match
 * the array, convert the literal to JSON, then JSON.parse. No eval.
 */

const DISTRICT_CALENDAR_URL =
  "https://rotary-ribi.org/districts/calendar.php?DistrictNo=1070";
const DISTRICT_BASE_URL = "https://rotary-ribi.org/districts/";

/** Extract the raw text of the `events: [ ... ]` array from the page. */
export function extractEventsArray(html: string): string {
  const marker = /events\s*:\s*\[/i.exec(html);
  if (!marker || marker.index === undefined) {
    throw new FeedParseError("District calendar: no `events: [` array found");
  }
  let depth = 0;
  let inString: string | null = null;
  for (let i = marker.index + marker[0].length - 1; i < html.length; i++) {
    const char = html[i];
    if (inString) {
      if (char === "\\") i++;
      else if (char === inString) inString = null;
      continue;
    }
    if (char === "'" || char === '"') inString = char;
    else if (char === "[") depth++;
    else if (char === "]") {
      depth--;
      if (depth === 0) return html.slice(marker.index + marker[0].length, i);
    }
  }
  throw new FeedParseError("District calendar: unterminated events array");
}

/**
 * Convert a JS object-literal array text into JSON-parseable text.
 * Single-pass, string-aware: double-quoted strings pass through verbatim,
 * single-quoted strings become double-quoted (with escapes), unquoted keys
 * after `{` or `,` get quoted, and trailing commas are dropped.
 */
export function jsArrayToJson(arrayText: string): string {
  let out = "";
  let i = 0;
  let prevMeaningful = ""; // last non-whitespace character outside strings
  while (i < arrayText.length) {
    const ch = arrayText[i];
    if (ch === '"') {
      // Copy a double-quoted string verbatim (honouring backslash escapes).
      let j = i + 1;
      let s = '"';
      while (j < arrayText.length) {
        if (arrayText[j] === "\\") {
          s += arrayText[j] + (arrayText[j + 1] ?? "");
          j += 2;
          continue;
        }
        s += arrayText[j];
        j++;
        if (arrayText[j - 1] === '"') break;
      }
      out += s;
      prevMeaningful = '"';
      i = j;
      continue;
    }
    if (ch === "'") {
      // Single-quoted string -> double-quoted, escaping backslashes/quotes.
      let j = i + 1;
      let body = "";
      while (j < arrayText.length) {
        if (arrayText[j] === "\\") {
          body += arrayText[j] + (arrayText[j + 1] ?? "");
          j += 2;
          continue;
        }
        if (arrayText[j] === "'") {
          j++; // closing quote: not part of the body
          break;
        }
        body += arrayText[j];
        j++;
      }
      out += `"${body.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
      prevMeaningful = '"';
      i = j;
      continue;
    }
    if (ch === ",") {
      // Drop trailing commas before } or ] (skip whitespace).
      let j = i + 1;
      while (j < arrayText.length && /\s/.test(arrayText[j])) j++;
      if (arrayText[j] === "}" || arrayText[j] === "]") {
        i = j; // skip the comma, keep the closer for the next iteration
        continue;
      }
    }
    if (/[A-Za-z_$]/.test(ch) && (prevMeaningful === "{" || prevMeaningful === ",")) {
      const keyMatch = /^([A-Za-z_$][\w$]*)\s*:/.exec(arrayText.slice(i));
      if (keyMatch) {
        out += `"${keyMatch[1]}"`;
        i += keyMatch[1].length;
        while (i < arrayText.length && /\s/.test(arrayText[i])) i++;
        if (arrayText[i] === ":") {
          out += ":";
          i++;
        }
        prevMeaningful = ":";
        continue;
      }
    }
    if (!/\s/.test(ch)) prevMeaningful = ch;
    out += ch;
    i++;
  }
  return out;
}

interface RawCalendarEvent {
  title?: string;
  start?: string;
  end?: string;
  url?: string;
  color?: string;
  rendering?: string;
  overlap?: boolean;
}

/** Parse the district calendar HTML into normalised FeedEvents. */
export function parseDistrictCalendar(
  html: string,
  source: FeedSource,
  counts?: { fetched: number; dropped: number },
): FeedEntry[] {
  const arrayText = extractEventsArray(html);
  let parsed: unknown;
  try {
    parsed = JSON.parse(`[${jsArrayToJson(arrayText)}]`);
  } catch (error) {
    throw new FeedParseError(
      `District calendar: events array is not valid JS/JSON: ${
        error instanceof Error ? error.message : String(error)
      }`,
      source,
    );
  }
  if (!Array.isArray(parsed)) {
    throw new FeedParseError("District calendar: events array is not an array", source);
  }
  const entries: FeedEntry[] = [];
  let dropped = 0;
  if (counts) counts.fetched = parsed.length;
  for (const raw of parsed as RawCalendarEvent[]) {
    // Background overlays (rendering: 'background', no title) are not events.
    if (!raw || typeof raw.title !== "string" || !raw.title || !raw.start) {
      dropped += 1;
      continue;
    }
    const url = raw.url
      ? new URL(raw.url, DISTRICT_BASE_URL).toString()
      : DISTRICT_CALENDAR_URL;
    const entry = makeEvent(
      {
        source,
        title: raw.title,
        start: raw.start,
        ...(raw.end ? { end: raw.end } : {}),
        url,
        externalId: raw.url ?? `${raw.title}|${raw.start}`,
      },
      (reason) => {
        dropped += 1;
        logFeed("warn", "dropped event", { source, reason });
      },
    );
    if (entry) entries.push(entry);
  }
  if (counts) counts.dropped = dropped;
  if (dropped > 0) {
    logFeed("warn", `district calendar dropped ${dropped} of ${parsed.length} raw events`, {
      source,
    });
  }
  return entries;
}

export interface DistrictCalendarAdapterOptions extends FeedHttpRequestOptions {
  url?: string;
}

export function createDistrictCalendarAdapter(
  options: DistrictCalendarAdapterOptions = {},
): FeedAdapter {
  const source: FeedSource = "district-1070-calendar";
  const url = options.url ?? DISTRICT_CALENDAR_URL;
  let stats: FetchStats = { fetched: 0, dropped: 0 };
  return {
    source,
    kind: "events",
    stats: () => stats,
    async fetch(): Promise<FeedEntry[]> {
      const response = await fetchFeed(url, source, options);
      if (response.notModified) {
        stats = { fetched: 0, dropped: 0 };
        return [];
      }
      const entries = parseDistrictCalendar(response.body, source, stats);
      return entries;
    },
  };
}