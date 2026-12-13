import { createHash } from "node:crypto";

import type { FeedEntry, FeedEvent, FeedItem, FeedSource } from "./schema";
import { toUtcIso } from "./time";

/**
 * Parse a timestamp from any source format: ISO-8601 (with or without zone),
 * naive district-local datetime, or RFC 822 (RSS pubDate). Naive strings are
 * interpreted in Europe/London; everything else via Date.parse.
 */
export function parseTimestampToUtc(value: string): string {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    return toUtcIso(trimmed);
  }
  const parsed = Date.parse(trimmed);
  if (Number.isNaN(parsed)) {
    throw new Error(`Unparseable timestamp: ${value}`);
  }
  return new Date(parsed).toISOString();
}

/**
 * Adapter contract (ADR-0004): one adapter per source, all emitting
 * normalised FeedItem/FeedEvent values. Adapters never touch the store.
 */

export interface FeedAdapter {
  readonly source: FeedSource;
  readonly kind: "news" | "events";
  /** Fetch + parse; throws typed FeedError subclasses on failure. */
  fetch(): Promise<FeedEntry[]>;
}

/** sha256 of the canonical JSON of an entry — the idempotency change-detector. */
export function contentHashOf(entry: FeedEntry): string {
  return createHash("sha256").update(canonicalise(entry)).digest("hex");
}

function canonicalise(entry: FeedEntry): string {
  const keys = Object.keys(entry).sort();
  const stable: Record<string, unknown> = {};
  for (const key of keys) {
    stable[key] = (entry as Record<string, unknown>)[key];
  }
  return JSON.stringify(stable);
}

/** Identity key: source+externalId when present, else the content hash. */
export function identityKeyOf(entry: FeedEntry, contentHash: string): string {
  return entry.externalId
    ? `${entry.source}:${entry.externalId}`
    : `${entry.source}:hash:${contentHash}`;
}

/**
 * Build a news FeedItem from raw RSS-ish fields, normalising the timestamp
 * to UTC. Returns undefined when required fields are missing/unparseable so
 * one bad item never sinks a whole feed.
 */
export function makeNewsItem(input: {
  source: FeedSource;
  title: string;
  url: string;
  publishedAt: string;
  summary?: string;
  externalId?: string;
}): FeedItem | undefined {
  try {
    return {
      kind: "news",
      source: input.source,
      title: input.title,
      url: input.url,
      publishedAt: parseTimestampToUtc(input.publishedAt),
      ...(input.summary ? { summary: input.summary } : {}),
      ...(input.externalId ? { externalId: input.externalId } : {}),
    };
  } catch {
    return undefined;
  }
}

/** Build an event FeedEvent from raw district-calendar fields. */
export function makeEvent(input: {
  source: FeedSource;
  title: string;
  start: string;
  end?: string;
  url?: string;
  externalId?: string;
  location?: string;
}): FeedEvent | undefined {
  try {
    const startAt = parseTimestampToUtc(input.start);
    const event: FeedEvent = {
      kind: "event",
      source: input.source,
      title: input.title,
      url: input.url ?? "",
      publishedAt: startAt,
      startAt,
      allDay: !input.start.includes("T"),
      visibility: "public",
      cancelled: false,
      ...(input.end ? { endAt: parseTimestampToUtc(input.end) } : {}),
      ...(input.externalId ? { externalId: input.externalId } : {}),
      ...(input.location ? { location: input.location } : {}),
    };
    return event;
  } catch {
    return undefined;
  }
}