import type { FeedAdapter } from "./adapter";
import { LastGoodCache, STALE_MS } from "./cache";
import type { FeedStore } from "./store";
import { safeUpsert } from "./store";
import { isRetriableFeedError } from "./errors";
import { logFeed } from "./log";

/**
 * Feed sync worker (ADR-0004): distributed lock, exponential backoff with
 * jitter, last-good cache updates, and alerting after 3 consecutive
 * failures or a 24h-stale cache.
 */

export const MAX_ATTEMPTS = 3;
export const BASE_DELAY_MS = 1_000;
export const MAX_DELAY_MS = 60_000;
export const ALERT_FAILURE_THRESHOLD = 3;

export interface LockStore {
  acquire(name: string, ttlMs: number): Promise<boolean>;
  release(name: string): Promise<void>;
}

/** Single-process lock; swap for a Postgres advisory-lock implementation in prod. */
export class InMemoryLockStore implements LockStore {
  private readonly held = new Map<string, number>();

  async acquire(name: string, ttlMs: number): Promise<boolean> {
    const expiry = this.held.get(name);
    const now = Date.now();
    if (expiry !== undefined && expiry > now) return false;
    this.held.set(name, now + ttlMs);
    return true;
  }

  async release(name: string): Promise<void> {
    this.held.delete(name);
  }
}

/** Exponential backoff with full jitter; deterministic given rng. */
export function backoffDelayMs(
  attempt: number,
  rng: () => number = Math.random,
  baseMs: number = BASE_DELAY_MS,
  maxMs: number = MAX_DELAY_MS,
): number {
  const exponential = Math.min(baseMs * 2 ** (attempt - 1), maxMs);
  return Math.round(rng() * exponential);
}

export type AlertFn = (message: string, details: Record<string, unknown>) => void;

const consoleAlert: AlertFn = (message, details) => {
  logFeed("error", message, details);
};

export interface WorkerOptions {
  adapters: FeedAdapter[];
  store: FeedStore;
  cache?: LastGoodCache;
  lock?: LockStore;
  lockName?: string;
  lockTtlMs?: number;
  alert?: AlertFn;
  sleep?: (ms: number) => Promise<void>;
  now?: () => Date;
  maxAttempts?: number;
}

export interface WorkerRunReport {
  source: string;
  status: "synced" | "not-modified" | "failed" | "skipped-lock";
  entries?: number;
  inserted?: number;
  updated?: number;
  unchanged?: number;
  attempts: number;
  error?: string;
  alertRaised?: boolean;
}

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Run one adapter with retries; update cache; raise alerts per policy. */
export async function syncAdapter(
  adapter: FeedAdapter,
  options: Required<Pick<WorkerOptions, "store" | "cache" | "alert" | "sleep" | "now" | "maxAttempts">>,
): Promise<WorkerRunReport> {
  const { store, cache, alert, sleep, now, maxAttempts } = options;
  const source = adapter.source;
  let lastErrorMessage = "unknown error";

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const entries = await adapter.fetch();
      const stats = adapter.stats?.();
      // A 200 whose every item was dropped by the adapter is a broken feed,
      // not "not-modified" (W3 silent-failure #4): do not record success.
      if (entries.length === 0 && stats && stats.fetched > 0 && stats.dropped > 0) {
        const state = cache.recordFailure(source, now());
        const message = `Feed returned ${stats.fetched} items, all ${stats.dropped} dropped in parsing`;
        logFeed("warn", message, { source });
        const alertRaised =
          state.consecutiveFailures >= ALERT_FAILURE_THRESHOLD ||
          (state.lastSuccessAt !== null &&
            now().getTime() - Date.parse(state.lastSuccessAt) >= STALE_MS);
        if (alertRaised) {
          alert(`Feed sync degraded for ${source}`, {
            consecutiveFailures: state.consecutiveFailures,
            lastSuccessAt: state.lastSuccessAt,
            lastError: message,
          });
        }
        return { source, status: "failed", attempts: attempt, error: message, alertRaised };
      }
      let inserted = 0;
      let updated = 0;
      let unchanged = 0;
      for (const entry of entries) {
        const result = await safeUpsert(store, entry, now());
        if (result.action === "inserted") inserted++;
        else if (result.action === "updated") updated++;
        else unchanged++;
      }
      cache.recordSuccess(source, now());
      logFeed("info", "Feed sync succeeded", {
        source,
        entries: entries.length,
        inserted,
        updated,
        unchanged,
        attempts: attempt,
      });
      return {
        source,
        status: entries.length === 0 ? "not-modified" : "synced",
        entries: entries.length,
        inserted,
        updated,
        unchanged,
        attempts: attempt,
      };
    } catch (error) {
      lastErrorMessage = error instanceof Error ? error.message : String(error);
      const retriable = isRetriableFeedError(error);
      if (!retriable || attempt === maxAttempts) {
        const state = cache.recordFailure(source, now());
        const alertRaised =
          state.consecutiveFailures >= ALERT_FAILURE_THRESHOLD ||
          (state.lastSuccessAt !== null &&
            now().getTime() - Date.parse(state.lastSuccessAt) >= STALE_MS);
        if (alertRaised) {
          alert(`Feed sync degraded for ${source}`, {
            consecutiveFailures: state.consecutiveFailures,
            lastSuccessAt: state.lastSuccessAt,
            lastError: lastErrorMessage,
          });
        }
        return { source, status: "failed", attempts: attempt, error: lastErrorMessage, alertRaised };
      }
      await sleep(backoffDelayMs(attempt));
    }
  }
  // Unreachable: the loop always returns or throws above.
  return { source, status: "failed", attempts: maxAttempts, error: lastErrorMessage };
}

/** Run all adapters under a lock; returns per-source reports. */
export async function runFeedSync(options: WorkerOptions): Promise<WorkerRunReport[]> {
  const {
    adapters,
    store,
    cache = new LastGoodCache(),
    lock = new InMemoryLockStore(),
    lockName = "feeds:sync",
    lockTtlMs = 10 * 60 * 1000,
    alert = consoleAlert,
    sleep = defaultSleep,
    now = () => new Date(),
    maxAttempts = MAX_ATTEMPTS,
  } = options;

  const acquired = await lock.acquire(lockName, lockTtlMs);
  if (!acquired) {
    return adapters.map((adapter) => ({
      source: adapter.source,
      status: "skipped-lock" as const,
      attempts: 0,
    }));
  }
  try {
    const reports: WorkerRunReport[] = [];
    for (const adapter of adapters) {
      reports.push(
        await syncAdapter(adapter, { store, cache, alert, sleep, now, maxAttempts }),
      );
    }
    return reports;
  } finally {
    await lock.release(lockName);
  }
}