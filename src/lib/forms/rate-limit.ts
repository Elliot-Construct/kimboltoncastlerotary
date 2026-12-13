/**
 * In-memory sliding-window rate limiter for public server actions.
 * Single-process is sufficient for the current deployment; the window and
 * cap are conservative (5 submissions per 10 minutes per key).
 */

const WINDOW_MS = 10 * 60_000;
const MAX_HITS = 5;

const hits = new Map<string, number[]>();

export interface RateLimitResult {
  ok: boolean;
  retryAfterSec: number;
}

export function checkRateLimit(key: string, now: number = Date.now()): RateLimitResult {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_HITS) {
    const oldest = recent[0] as number;
    const retryAfterSec = Math.ceil((WINDOW_MS - (now - oldest)) / 1000);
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
}