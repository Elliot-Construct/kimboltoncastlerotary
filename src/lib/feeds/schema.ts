import { z } from "zod";

import { FeedParseError } from "./errors";

/**
 * Common normalised schema for all feed sources (ADR-0004).
 * Imported items are untrusted: every field is bounded, URLs are
 * scheme-validated, timestamps are ISO-8601 UTC.
 */

export const FEED_SOURCES = [
  "rotary-international",
  "rotary-gbi",
  "district-1070-calendar",
] as const;

export const feedSourceSchema = z.enum(FEED_SOURCES);
export type FeedSource = z.infer<typeof feedSourceSchema>;

export const MAX_TITLE_LENGTH = 500;
export const MAX_SUMMARY_LENGTH = 2000;
export const MAX_URL_LENGTH = 2000;
export const MAX_EXTERNAL_ID_LENGTH = 300;

/** http(s) only — javascript:, data:, file: etc. are rejected at the boundary. */
const safeUrl = z
  .string()
  .max(MAX_URL_LENGTH)
  .refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  }, "URL must be absolute http(s)");

const isoUtcDatetime = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid ISO-8601 timestamp")
  .transform((value) => new Date(value).toISOString());

export const feedItemBaseSchema = z.object({
  source: feedSourceSchema,
  /** Publisher-side identity; when absent the content hash is the identity. */
  externalId: z.string().min(1).max(MAX_EXTERNAL_ID_LENGTH).optional(),
  title: z.string().min(1).max(MAX_TITLE_LENGTH),
  summary: z.string().max(MAX_SUMMARY_LENGTH).optional(),
  url: safeUrl,
  /** Publication time, normalised to UTC ISO-8601. */
  publishedAt: isoUtcDatetime,
  updatedAt: isoUtcDatetime.optional(),
  /** Source image, carried only when rights are recorded (§13.4). */
  imageUrl: safeUrl.optional(),
  /** Rights statement for imageUrl; unlicensed thumbnails are not displayed. */
  imageRights: z.string().max(MAX_SUMMARY_LENGTH).optional(),
});

export const feedItemSchema = feedItemBaseSchema.extend({
  kind: z.literal("news"),
});

export const feedEventSchema = feedItemBaseSchema.extend({
  kind: z.literal("event"),
  /** Event start, UTC ISO-8601. */
  startAt: isoUtcDatetime,
  /** Event end, UTC ISO-8601; must not precede startAt. */
  endAt: isoUtcDatetime.optional(),
  /** True for date-only (all-day) events. */
  allDay: z.boolean().default(false),
  location: z.string().max(MAX_TITLE_LENGTH).optional(),
  /** Public feeds only ever expose events with this status. */
  visibility: z.enum(["public", "internal"]).default("public"),
  cancelled: z.boolean().default(false),
});

export type FeedItem = z.infer<typeof feedItemSchema>;
export type FeedEvent = z.infer<typeof feedEventSchema>;
export type FeedEntry = FeedItem | FeedEvent;

export const freshnessLabelSchema = z.enum(["fresh", "aging", "stale", "failed"]);
export type FreshnessLabel = z.infer<typeof freshnessLabelSchema>;

/** A stored entry plus ingestion metadata. */
export const storedEntrySchema = z.object({
  entry: feedItemSchema.or(feedEventSchema),
  /** sha256 of the canonicalised entry — change detector for idempotent upsert. */
  contentHash: z.string().length(64),
  /** Monotonic revision counter; drives ICS SEQUENCE. */
  revision: z.number().int().nonnegative(),
  firstSeenAt: isoUtcDatetime,
  lastSeenAt: isoUtcDatetime,
  /**
   * Editorial moderation state (§13.4). Absent means "pending" (awaiting
   * review). Public surfaces show approved items only; the state survives
   * refreshes and cache rehydration.
   */
  moderationState: z.enum(["pending", "approved", "hidden"]).optional(),
});

export type StoredEntry = z.infer<typeof storedEntrySchema>;

export function parseFeedEntry(value: unknown): FeedEntry {
  try {
    return feedItemSchema.or(feedEventSchema).parse(value);
  } catch (error) {
    // Keep the typed-error contract: callers catch FeedError, never raw
    // ZodError (W3 TS review H4).
    throw new FeedParseError(
      `Feed entry failed schema validation: ${
        error instanceof Error ? error.message : String(error)
      }`,
      undefined,
      error,
    );
  }
}