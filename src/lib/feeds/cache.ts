import type { FreshnessLabel } from "./schema";

/**
 * Last-good cache with freshness labels (ADR-0004).
 *
 * freshness(fresh < 1h, aging < 6h, stale >= 24h) drives both the
 * /rss.xml X-Freshness header and the worker's alert decision.
 */

export const FRESH_MS = 60 * 60 * 1000; // 1 hour
export const AGING_MS = 6 * 60 * 60 * 1000; // 6 hours
export const STALE_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface CacheState {
  lastSuccessAt: string | null;
  lastErrorAt: string | null;
  consecutiveFailures: number;
}

export function freshnessOf(state: CacheState, now: Date = new Date()): FreshnessLabel {
  if (!state.lastSuccessAt) return "failed";
  const ageMs = now.getTime() - Date.parse(state.lastSuccessAt);
  if (ageMs < FRESH_MS) return "fresh";
  if (ageMs < AGING_MS) return "aging";
  if (ageMs >= STALE_MS) return "stale";
  return "aging";
}

/**
 * In-process last-good cache. Per-source state; the worker updates it on
 * every run and the feed endpoints read labels from it.
 */
export class LastGoodCache {
  private readonly states = new Map<string, CacheState>();

  getState(source: string): CacheState {
    return this.states.get(source) ?? {
      lastSuccessAt: null,
      lastErrorAt: null,
      consecutiveFailures: 0,
    };
  }

  recordSuccess(source: string, now: Date = new Date()): void {
    this.states.set(source, {
      lastSuccessAt: now.toISOString(),
      lastErrorAt: this.getState(source).lastErrorAt,
      consecutiveFailures: 0,
    });
  }

  recordFailure(source: string, now: Date = new Date()): CacheState {
    const previous = this.getState(source);
    const next: CacheState = {
      lastSuccessAt: previous.lastSuccessAt,
      lastErrorAt: now.toISOString(),
      consecutiveFailures: previous.consecutiveFailures + 1,
    };
    this.states.set(source, next);
    return next;
  }

  label(source: string, now: Date = new Date()): FreshnessLabel {
    return freshnessOf(this.getState(source), now);
  }
}

const LABEL_RANK: Record<FreshnessLabel, number> = {
  fresh: 0,
  aging: 1,
  stale: 2,
  failed: 3,
};

/**
 * Worst freshness label across sources (W3 code-review M3): a healthy
 * source must not mask a dead one on an aggregated feed.
 */
export function worstLabel(
  cache: LastGoodCache,
  sources: readonly string[],
  now: Date = new Date(),
): FreshnessLabel {
  let worst: FreshnessLabel = "fresh";
  for (const source of sources) {
    const label = cache.label(source, now);
    if (LABEL_RANK[label] > LABEL_RANK[worst]) worst = label;
  }
  return worst;
}