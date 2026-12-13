/**
 * In-memory sliding-window rate limiter for public server actions.
 * Single-process is sufficient for the current deployment; the window and
 * cap are conservative (5 submissions per 10 minutes per key).
 *
 * Expired keys are evicted on every check (throttled), so a stream of
 * unique spoofed IPs cannot grow the map without bound (W3 security #7 /
 * code-review M8).
 */

const WINDOW_MS = 10 * 60_000;
const MAX_HITS = 5;
const PRUNE_INTERVAL_MS = 60_000;

const hits = new Map<string, number[]>();
let lastPruneAt = 0;

export interface RateLimitResult {
  ok: boolean;
  retryAfterSec: number;
}

/** Drop keys whose whole window has expired. */
export function pruneExpired(now: number = Date.now()): void {
  if (now - lastPruneAt < PRUNE_INTERVAL_MS && lastPruneAt !== 0) return;
  lastPruneAt = now;
  for (const [key, times] of hits) {
    const recent = times.filter((t) => now - t < WINDOW_MS);
    if (recent.length === 0) hits.delete(key);
    else hits.set(key, recent);
  }
}

export function checkRateLimit(key: string, now: number = Date.now()): RateLimitResult {
  pruneExpired(now);
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_HITS) {
    const oldest = recent[0];
    const retryAfterSec =
      oldest === undefined ? Math.ceil(WINDOW_MS / 1000) : Math.ceil((WINDOW_MS - (now - oldest)) / 1000);
    hits.set(key, recent);
    return { ok: false, retryAfterSec };
  }
  recent.push(now);
  hits.set(key, recent);
  return { ok: true, retryAfterSec: 0 };
}

/** Test helper: drop all recorded hits. */
export function resetRateLimits(): void {
  hits.clear();
  lastPruneAt = 0;
}