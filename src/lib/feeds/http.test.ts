import { describe, expect, it } from "vitest";

import { fetchFeed } from "./http";
import { FeedSizeLimitError, FeedTimeoutError } from "./errors";

describe("fetchFeed caps and conditional GET", () => {
  it("rejects payloads over the size cap (content-length declared)", async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (() =>
      Promise.resolve(
        new Response("x".repeat(100), {
          status: 200,
          headers: { "content-length": "100" },
        }),
      )) as typeof fetch;
    try {
      await expect(fetchFeed("https://www.rotary.org/feed", "s", { maxBytes: 50 })).rejects.toThrow(
        FeedSizeLimitError,
      );
    } finally {
      globalThis.fetch = original;
    }
  });

  it("rejects payloads over the size cap (actual body)", async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (() =>
      Promise.resolve(new Response("x".repeat(200), { status: 200 })) ) as typeof fetch;
    try {
      await expect(fetchFeed("https://www.rotary.org/feed", "s", { maxBytes: 100 })).rejects.toThrow(
        FeedSizeLimitError,
      );
    } finally {
      globalThis.fetch = original;
    }
  });

  it("surfaces HTTP errors as FeedFetchError with status", async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (() => Promise.resolve(new Response("nope", { status: 503 }))) as typeof fetch;
    try {
      await expect(fetchFeed("https://www.rotary.org/feed", "s")).rejects.toMatchObject({
        code: "FEED_FETCH_ERROR",
        status: 503,
      });
    } finally {
      globalThis.fetch = original;
    }
  });

  it("maps aborts to FeedTimeoutError", async () => {
    const original = globalThis.fetch;
    globalThis.fetch = ((_url: unknown, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          const error = new Error("This operation was aborted");
          error.name = "TimeoutError";
          reject(error);
        });
      })) as typeof fetch;
    try {
      await expect(
        fetchFeed("https://www.rotary.org/feed", "s", { timeoutMs: 10 }),
      ).rejects.toThrow(FeedTimeoutError);
    } finally {
      globalThis.fetch = original;
    }
  });

  it("sends If-None-Match / If-Modified-Since and reports 304", async () => {
    const original = globalThis.fetch;
    let captured: Headers | undefined;
    globalThis.fetch = (( _url: unknown, init?: RequestInit) => {
      captured = new Headers(init?.headers);
      return Promise.resolve(new Response(null, { status: 304 }));
    }) as typeof fetch;
    try {
      const result = await fetchFeed("https://www.rotary.org/feed", "s", {
        conditional: { etag: '"abc"', lastModified: "Tue, 09 Dec 2026 08:00:00 GMT" },
      });
      expect(result.notModified).toBe(true);
      expect(captured?.get("if-none-match")).toBe('"abc"');
      expect(captured?.get("if-modified-since")).toBe("Tue, 09 Dec 2026 08:00:00 GMT");
    } finally {
      globalThis.fetch = original;
    }
  });

  it("returns etag/last-modified from a 200 response", async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (() =>
      Promise.resolve(
        new Response("<rss/>", {
          status: 200,
          headers: { etag: '"e1"', "last-modified": "Wed, 10 Dec 2026 08:00:00 GMT" },
        }),
      )) as typeof fetch;
    try {
      const result = await fetchFeed("https://www.rotary.org/feed", "s");
      expect(result.etag).toBe('"e1"');
      expect(result.lastModified).toBe("Wed, 10 Dec 2026 08:00:00 GMT");
      expect(result.notModified).toBe(false);
    } finally {
      globalThis.fetch = original;
    }
  });
});