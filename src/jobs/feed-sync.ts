import { createDistrictCalendarAdapter } from "../lib/feeds/district-calendar-adapter";
import { createRssAdapter } from "../lib/feeds/rss-adapter";
import { InMemoryFeedStore, type FeedStore } from "../lib/feeds/store";
import { LastGoodCache } from "../lib/feeds/cache";
import { runFeedSync, type WorkerRunReport } from "../lib/feeds/worker";
import type { FeedAdapter } from "../lib/feeds/adapter";

/**
 * Feed sync job (src/jobs). Schedule per PLAN §6 / ADR-0004:
 * hourly for news sources, six-hourly for district events.
 * Triggered by the scheduler (cron route or external timer); the lock in
 * runFeedSync makes overlapping runs safe.
 */

export const NEWS_INTERVAL_MS = 60 * 60 * 1000; // hourly
export const EVENTS_INTERVAL_MS = 6 * 60 * 60 * 1000; // six-hourly

let sharedStore: FeedStore | undefined;
let sharedCache: LastGoodCache | undefined;

/**
 * Seam for W2-cms: once Payload collections land, swap the in-memory store
 * for a Payload-backed implementation here. Endpoints and worker read via
 * these accessors only.
 */
export function getFeedStore(): FeedStore {
  sharedStore ??= new InMemoryFeedStore();
  return sharedStore;
}

export function getFeedCache(): LastGoodCache {
  sharedCache ??= new LastGoodCache();
  return sharedCache;
}

export function buildAdapters(): FeedAdapter[] {
  return [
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
}

export async function runFeeds(): Promise<WorkerRunReport[]> {
  return runFeedSync({
    adapters: buildAdapters(),
    store: getFeedStore(),
    cache: getFeedCache(),
  });
}