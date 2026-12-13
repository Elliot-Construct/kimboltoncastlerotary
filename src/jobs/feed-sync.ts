import { createDistrictCalendarAdapter } from "../lib/feeds/district-calendar-adapter";
import { createRssAdapter } from "../lib/feeds/rss-adapter";
import { InMemoryFeedStore, type FeedStore } from "../lib/feeds/store";
import { PayloadFeedStore } from "../lib/feeds/payload-store";
import { LastGoodCache } from "../lib/feeds/cache";
import { runFeedSync, type WorkerRunReport } from "../lib/feeds/worker";
import type { FeedAdapter } from "../lib/feeds/adapter";

/**
 * Feed sync job (src/jobs). Schedule per PLAN §6 / ADR-0004:
 * hourly for news sources, six-hourly for district events.
 * Triggered by the scheduler (cron route /api/cron/feeds or the
 * scripts/schedule-feeds.ts worker); the lock in runFeedSync makes
 * overlapping runs safe.
 */

export const NEWS_INTERVAL_MS = 60 * 60 * 1000; // hourly
export const EVENTS_INTERVAL_MS = 6 * 60 * 60 * 1000; // six-hourly

/** Adapter kinds runFeeds can be asked to run (scheduler cadences differ). */
export type FeedKind = "news" | "events";

let sharedStore: FeedStore | undefined;
let sharedCache: LastGoodCache | undefined;
let sharedAdapters: FeedAdapter[] | undefined;

/**
 * Durable store seam (W3 blocker 3): news/items land in the Payload
 * `imported-items` collection and events in `events`, with the in-memory
 * map kept as a read-through cache. Payload init is lazy; if the database
 * is unreachable the store degrades to memory-only and logs once.
 */
export function getFeedStore(): FeedStore {
  sharedStore ??= new PayloadFeedStore(new InMemoryFeedStore());
  return sharedStore;
}

export function getFeedCache(): LastGoodCache {
  sharedCache ??= new LastGoodCache();
  return sharedCache;
}

/**
 * Adapters are built once and reused (W3 code-review M6): the per-adapter
 * conditional-GET closure (ETag/Last-Modified) must survive across runs or
 * every sync refetches the full feed.
 */
export function buildAdapters(): FeedAdapter[] {
  sharedAdapters ??= [
    createRssAdapter({
      source: "rotary-international",
      url: "https://www.rotary.org/rss.xml",
    }),
    createRssAdapter({
      source: "rotary-gbi",
      url: "https://www.rotarygbi.org/feed/",
    }),
    createDistrictCalendarAdapter(),
  ];
  return sharedAdapters;
}

export interface RunFeedsOptions {
  /** Restrict to adapter kinds; default runs all. */
  kinds?: FeedKind[];
}

export async function runFeeds(options: RunFeedsOptions = {}): Promise<WorkerRunReport[]> {
  const kinds = options.kinds;
  const adapters = buildAdapters().filter(
    (adapter) => !kinds || kinds.includes(adapter.kind),
  );
  return runFeedSync({
    adapters,
    store: getFeedStore(),
    cache: getFeedCache(),
  });
}