import { buildAdaptersFromConfigs, DEFAULT_SOURCE_CONFIGS, mergeSourceConfigs, type SourceConfig } from "../lib/feeds/source-config";
import { InMemoryFeedStore, type FeedStore } from "../lib/feeds/store";
import { PayloadFeedStore, feedPayload } from "../lib/feeds/payload-store";
import { LastGoodCache } from "../lib/feeds/cache";
import { runFeedSync, type WorkerRunReport } from "../lib/feeds/worker";
import { logFeed } from "../lib/feeds/log";
import type { FeedAdapter } from "../lib/feeds/adapter";

/**
 * Feed sync job (src/jobs). Schedule per PLAN §6 / ADR-0004:
 * hourly for news sources, six-hourly for district events.
 * Triggered by the scheduler (cron route /api/cron/feeds or the
 * scripts/schedule-feeds.ts worker); the lock in runFeedSync makes
 * overlapping runs safe.
 *
 * Source definitions are config-driven (§13.3): the Payload `sources`
 * collection is merged over DEFAULT_SOURCE_CONFIGS; disabled/paused
 * sources are not synced. The server-side host allowlist stays
 * independent of CMS fields (source-config.ts).
 */

export const NEWS_INTERVAL_MS = 60 * 60 * 1000; // hourly
export const EVENTS_INTERVAL_MS = 6 * 60 * 60 * 1000; // six-hourly

/** Adapter kinds runFeeds can be asked to run (scheduler cadences differ). */
export type FeedKind = "news" | "events";

let sharedStore: FeedStore | undefined;
let sharedCache: LastGoodCache | undefined;
/** Adapters are memoised per resolved-config signature so conditional-GET
 *  state (ETag/Last-Modified) survives across runs (W3 code-review M6). */
let sharedAdapters: { key: string; adapters: FeedAdapter[] } | undefined;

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
 * Resolve source configs: Payload `sources` rows merged over defaults.
 * Falls back to defaults when the CMS is unreachable (logged once).
 */
export async function getSourceConfigs(): Promise<SourceConfig[]> {
  try {
    const payload = await feedPayload();
    if (!payload) return [...DEFAULT_SOURCE_CONFIGS];
    const { docs } = await payload.find({
      collection: "sources",
      limit: 200,
      pagination: false,
    });
    return mergeSourceConfigs(docs);
  } catch (error) {
    logFeed("warn", "Source config load failed, using defaults", {
      error: error instanceof Error ? error.message : String(error),
    });
    return [...DEFAULT_SOURCE_CONFIGS];
  }
}

/**
 * Adapters for the resolved configs, memoised by config signature so the
 * per-adapter conditional-GET closure survives across runs.
 */
export async function getAdapters(): Promise<FeedAdapter[]> {
  const configs = await getSourceConfigs();
  const key = JSON.stringify(
    configs.map((c) => [c.id, c.kind, c.url, c.enabled]),
  );
  if (sharedAdapters && sharedAdapters.key === key) return sharedAdapters.adapters;
  const adapters = buildAdaptersFromConfigs(configs);
  sharedAdapters = { key, adapters };
  return adapters;
}

/**
 * Default adapters (no CMS): the three registered sources. Kept for
 * tests and as the fallback when config resolution is unavailable.
 */
export function buildAdapters(): FeedAdapter[] {
  return buildAdaptersFromConfigs(DEFAULT_SOURCE_CONFIGS);
}

export interface RunFeedsOptions {
  /** Restrict to adapter kinds; default runs all. */
  kinds?: FeedKind[];
}

export async function runFeeds(options: RunFeedsOptions = {}): Promise<WorkerRunReport[]> {
  const kinds = options.kinds;
  const adapters = (await getAdapters()).filter(
    (adapter) => !kinds || kinds.includes(adapter.kind),
  );
  return runFeedSync({
    adapters,
    store: getFeedStore(),
    cache: getFeedCache(),
  });
}

// Re-exported for the scheduler's kind filtering convenience.