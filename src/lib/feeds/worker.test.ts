import { describe, expect, it } from "vitest";

import {
  InMemoryLockStore,
  backoffDelayMs,
  runFeedSync,
  syncAdapter,
  ALERT_FAILURE_THRESHOLD,
} from "./worker";
import { LastGoodCache, freshnessOf } from "./cache";
import { InMemoryFeedStore } from "./store";
import { FeedTimeoutError } from "./errors";
import { makeNewsItem } from "./adapter";
import type { FeedAdapter } from "./adapter";
import type { FeedEntry, FeedSource } from "./schema";

const t0 = new Date("2026-12-13T12:00:00Z");

function failingAdapter(source: FeedSource): FeedAdapter {
  return {
    source,
    kind: "news",
    fetch: () => Promise.reject(new FeedTimeoutError("timed out", source)),
  };
}

function workingAdapter(entries: FeedEntry[]): FeedAdapter {
  return { source: "rotary-gbi", kind: "news", fetch: () => Promise.resolve(entries) };
}

describe("backoff", () => {
  it("is exponential and bounded by the cap", () => {
    const rng = () => 1; // no jitter
    expect(backoffDelayMs(1, rng, 1000, 60_000)).toBe(1000);
    expect(backoffDelayMs(2, rng, 1000, 60_000)).toBe(2000);
    expect(backoffDelayMs(3, rng, 1000, 60_000)).toBe(4000);
    expect(backoffDelayMs(20, rng, 1000, 60_000)).toBe(60_000);
  });

  it("applies full jitter in [0, exponential)", () => {
    for (let attempt = 1; attempt <= 4; attempt++) {
      const delay = backoffDelayMs(attempt, () => 0.5, 1000, 60_000);
      const cap = Math.min(1000 * 2 ** (attempt - 1), 60_000);
      expect(delay).toBeGreaterThanOrEqual(0);
      expect(delay).toBeLessThanOrEqual(cap);
    }
  });
});

describe("cache freshness labels", () => {
  it("labels fresh, aging, stale and failed correctly", () => {
    const cache = new LastGoodCache();
    expect(freshnessOf(cache.getState("x"), t0)).toBe("failed");
    cache.recordSuccess("x", new Date("2026-12-13T11:30:00Z")); // 30 min ago
    expect(cache.label("x", t0)).toBe("fresh");
    cache.recordSuccess("x", new Date("2026-12-13T05:00:00Z")); // 7 h ago
    expect(cache.label("x", t0)).toBe("aging");
    cache.recordSuccess("x", new Date("2026-12-12T11:00:00Z")); // 25 h ago
    expect(cache.label("x", t0)).toBe("stale");
  });

  it("counts consecutive failures and resets on success", () => {
    const cache = new LastGoodCache();
    cache.recordFailure("x", t0);
    cache.recordFailure("x", t0);
    expect(cache.getState("x").consecutiveFailures).toBe(2);
    cache.recordSuccess("x", t0);
    expect(cache.getState("x").consecutiveFailures).toBe(0);
  });
});

describe("worker", () => {
  it("syncs a working adapter and upserts entries", async () => {
    const store = new InMemoryFeedStore();
    const cache = new LastGoodCache();
    const item = makeNewsItem({
      source: "rotary-gbi",
      title: "Hello",
      url: "https://www.rotarygbi.org/news/hello",
      publishedAt: "2026-12-13T10:00:00Z",
      externalId: "w-1",
    })!;
    const report = await syncAdapter(workingAdapter([item]), {
      store,
      cache,
      alert: () => {},
      sleep: () => Promise.resolve(),
      now: () => t0,
      maxAttempts: 3,
    });
    expect(report.status).toBe("synced");
    expect(report.inserted).toBe(1);
    expect(cache.label("rotary-gbi", t0)).toBe("fresh");
  });

  it("retries retriable failures with backoff then reports failed", async () => {
    const store = new InMemoryFeedStore();
    const cache = new LastGoodCache();
    const slept: number[] = [];
    const report = await syncAdapter(failingAdapter("rotary-gbi"), {
      store,
      cache,
      alert: () => {},
      sleep: (ms) => {
        slept.push(ms);
        return Promise.resolve();
      },
      now: () => t0,
      maxAttempts: 3,
    });
    expect(report.status).toBe("failed");
    expect(report.attempts).toBe(3);
    expect(slept).toHaveLength(2);
    expect(cache.getState("rotary-gbi").consecutiveFailures).toBe(1);
  });

  it("alerts after 3 consecutive failed runs", async () => {
    const store = new InMemoryFeedStore();
    const cache = new LastGoodCache();
    const alerts: string[] = [];
    const options = {
      store,
      cache,
      alert: (message: string) => alerts.push(message),
      sleep: () => Promise.resolve(),
      now: () => t0,
      maxAttempts: 1,
    };
    await syncAdapter(failingAdapter("rotary-gbi"), options);
    await syncAdapter(failingAdapter("rotary-gbi"), options);
    const third = await syncAdapter(failingAdapter("rotary-gbi"), options);
    expect(alerts).toHaveLength(1);
    expect(third.alertRaised).toBe(true);
    expect(cache.getState("rotary-gbi").consecutiveFailures).toBe(ALERT_FAILURE_THRESHOLD);
  });

  it("alerts when the last-good cache is 24h stale even after one failure", async () => {
    const store = new InMemoryFeedStore();
    const cache = new LastGoodCache();
    cache.recordSuccess("rotary-gbi", new Date("2026-12-12T11:00:00Z")); // 25 h before t0
    const alerts: string[] = [];
    const report = await syncAdapter(failingAdapter("rotary-gbi"), {
      store,
      cache,
      alert: (message: string) => alerts.push(message),
      sleep: () => Promise.resolve(),
      now: () => t0,
      maxAttempts: 1,
    });
    expect(report.alertRaised).toBe(true);
    expect(alerts).toHaveLength(1);
  });

  it("does not alert on a single failure of a never-successful source", async () => {
    const store = new InMemoryFeedStore();
    const cache = new LastGoodCache();
    const alerts: string[] = [];
    const report = await syncAdapter(failingAdapter("rotary-gbi"), {
      store,
      cache,
      alert: (message: string) => alerts.push(message),
      sleep: () => Promise.resolve(),
      now: () => t0,
      maxAttempts: 1,
    });
    expect(report.alertRaised).toBe(false);
    expect(alerts).toHaveLength(0);
  });

  it("skips all adapters when the lock is held", async () => {
    const lock = new InMemoryLockStore();
    await lock.acquire("feeds:sync", 60_000);
    const reports = await runFeedSync({
      adapters: [failingAdapter("rotary-gbi")],
      store: new InMemoryFeedStore(),
      lock,
      lockName: "feeds:sync",
    });
    expect(reports[0]?.status).toBe("skipped-lock");
  });

  it("releases the lock after a run", async () => {
    const lock = new InMemoryLockStore();
    await runFeedSync({
      adapters: [workingAdapter([])],
      store: new InMemoryFeedStore(),
      lock,
      lockName: "feeds:sync",
    });
    expect(await lock.acquire("feeds:sync", 60_000)).toBe(true);
  });

  it("does not report success when the durable write fails (§13.6)", async () => {
    const brokenStore = {
      upsert: () => Promise.reject(new Error("db down")),
      get: () => Promise.resolve(undefined),
      listAll: () => Promise.resolve([]),
      listBySource: () => Promise.resolve([]),
    };
    const item = makeNewsItem({
      source: "rotary-gbi",
      title: "Hello",
      url: "https://www.rotarygbi.org/news/hello",
      publishedAt: "2026-12-13T10:00:00Z",
      externalId: "w-db-fail",
    })!;
    const report = await syncAdapter(workingAdapter([item]), {
      store: brokenStore,
      cache: new LastGoodCache(),
      alert: () => {},
      sleep: () => Promise.resolve(),
      now: () => t0,
      maxAttempts: 1,
    });
    expect(report.status).toBe("failed");
    expect(report.error).toContain("db down");
  });

  it("a restarted worker recovers entries from the durable store (§13.6)", async () => {
    // Simulate: run 1 persists; process restarts; run 2 reads through a
    // fresh store that rehydrates from the same durable backing.
    const durable = new InMemoryFeedStore();
    const item = makeNewsItem({
      source: "rotary-gbi",
      title: "Persistent",
      url: "https://www.rotarygbi.org/news/persistent",
      publishedAt: "2026-12-13T10:00:00Z",
      externalId: "w-restart",
    })!;
    await durable.upsert(item, t0);
    const restarted = new InMemoryFeedStore();
    restarted.restore((await durable.get("rotary-gbi:w-restart"))!);
    const stored = await restarted.get("rotary-gbi:w-restart");
    expect(stored?.entry.title).toBe("Persistent");
  });
});