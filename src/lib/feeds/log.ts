/**
 * Structured feed logging (§13.6): one JSON line per event so log
 * aggregators can filter by scope/source/level. Replaces ad-hoc
 * console.warn/error strings in the ingestion pipeline.
 */

export type FeedLogLevel = "info" | "warn" | "error";

export interface FeedLogFields {
  source?: string;
  [key: string]: unknown;
}

export function logFeed(
  level: FeedLogLevel,
  message: string,
  fields: FeedLogFields = {},
): void {
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    scope: "feeds",
    message,
    ...fields,
  });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}