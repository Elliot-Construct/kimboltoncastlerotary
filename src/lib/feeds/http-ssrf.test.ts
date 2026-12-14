import { afterEach, describe, expect, it } from "vitest";

import {
  DEFAULT_MAX_REDIRECTS,
  FEED_ALLOWED_HOSTS,
  assertFeedUrl,
  fetchFeed,
  isPrivateAddress,
} from "./http";
import { FeedFetchError } from "./errors";

/** Mock globalThis.fetch for the duration of a test. */
function mockFetch(impl: (url: unknown, init?: RequestInit) => Promise<Response>) {
  const original = globalThis.fetch;
  globalThis.fetch = impl as typeof fetch;
  return () => {
    globalThis.fetch = original;
  };
}

function redirectResponse(location: string, status = 302): Response {
  return new Response(null, { status, headers: { location } });
}

describe("assertFeedUrl (SSRF allowlist)", () => {
  it("accepts allowlisted http(s) hosts", () => {
    expect(() => assertFeedUrl("https://www.rotary.org/rss.xml", "s")).not.toThrow();
    expect(() => assertFeedUrl("http://rotarygbi.org/feed/", "s")).not.toThrow();
  });

  it("rejects non-allowlisted hosts, non-http schemes and relative URLs", () => {
    expect(() => assertFeedUrl("https://evil.example/feed", "s")).toThrow(/not in allowlist/);
    expect(() => assertFeedUrl("file:///etc/passwd", "s")).toThrow(/scheme/);
    expect(() => assertFeedUrl("/relative", "s")).toThrow(/not absolute/);
  });

  it("rejects private literal IPs even when allowlisted", () => {
    expect(() =>
      assertFeedUrl("http://127.0.0.1/feed", "s", ["127.0.0.1"]),
    ).toThrow(/private address/);
    expect(() =>
      assertFeedUrl("http://10.0.0.5/feed", "s", ["10.0.0.5"]),
    ).toThrow(/private address/);
    expect(() =>
      assertFeedUrl("http://192.168.1.1/feed", "s", ["192.168.1.1"]),
    ).toThrow(/private address/);
    expect(() =>
      assertFeedUrl("http://169.254.169.254/latest/meta-data/", "s", [
        "169.254.169.254",
      ]),
    ).toThrow(/private address/);
  });

  it("rejects internal hostnames", () => {
    expect(() => assertFeedUrl("http://localhost/feed", "s", ["localhost"])).toThrow(
      /internal/,
    );
    expect(() =>
      assertFeedUrl("http://db.internal/feed", "s", ["db.internal"]),
    ).toThrow(/internal/);
  });
});

describe("isPrivateAddress", () => {
  it("flags private, loopback, link-local, CGNAT and ULA ranges", () => {
    for (const ip of [
      "10.1.2.3",
      "127.0.0.1",
      "172.16.0.1",
      "172.31.255.255",
      "192.168.0.1",
      "169.254.1.1",
      "100.64.0.1",
      "0.0.0.0",
      "::1",
      "fc00::1",
      "fd12::3",
      "fe80::1",
    ]) {
      expect(isPrivateAddress(ip), ip).toBe(true);
    }
  });

  it("passes public addresses", () => {
    for (const ip of ["8.8.8.8", "172.15.0.1", "172.32.0.1", "100.128.0.1", "2606:4700::1111"]) {
      expect(isPrivateAddress(ip), ip).toBe(false);
    }
  });
});

describe("fetchFeed redirect validation (W5G §14.4)", () => {
  let restore: (() => void) | undefined;
  afterEach(() => restore?.());

  it("validates every redirect hop against the allowlist", async () => {
    restore = mockFetch(async (url) => {
      const u = String(url);
      if (u === "https://www.rotary.org/rss.xml") {
        return redirectResponse("https://rotarygbi.org/moved-feed");
      }
      if (u === "https://rotarygbi.org/moved-feed") {
        return redirectResponse("https://evil.example/feed");
      }
      return new Response("<rss/>", { status: 200 });
    });
    await expect(fetchFeed("https://www.rotary.org/rss.xml", "s")).rejects.toThrow(
      /evil.example.*not in allowlist/,
    );
  });

  it("rejects a redirect to a private/internal address", async () => {
    restore = mockFetch(async (url) => {
      const u = String(url);
      if (u === "https://www.rotary.org/rss.xml") {
        return redirectResponse("http://127.0.0.1:8080/admin");
      }
      return new Response("<rss/>", { status: 200 });
    });
    await expect(fetchFeed("https://www.rotary.org/rss.xml", "s")).rejects.toThrow(
      /private address/,
    );
  });

  it("rejects relative redirect Locations resolved off-allowlist", async () => {
    restore = mockFetch(async (url) => {
      const u = String(url);
      if (u === "https://www.rotary.org/rss.xml") {
        return redirectResponse("https://other.example.org/feed");
      }
      return new Response("<rss/>", { status: 200 });
    });
    await expect(fetchFeed("https://www.rotary.org/rss.xml", "s")).rejects.toThrow(
      /not in allowlist/,
    );
  });

  it("enforces the redirect cap", async () => {
    restore = mockFetch(async () => redirectResponse("https://www.rotary.org/loop"));
    await expect(
      fetchFeed("https://www.rotary.org/feed", "s", { maxRedirects: 2 }),
    ).rejects.toThrow(/exceeded 2 redirects/);
  });

  it("defaults to 3 redirects and follows valid chains", async () => {
    expect(DEFAULT_MAX_REDIRECTS).toBe(3);
    const seen: string[] = [];
    restore = mockFetch(async (url) => {
      const u = String(url);
      seen.push(u);
      if (u === "https://www.rotary.org/a") return redirectResponse("https://rotary.org/b");
      if (u === "https://rotary.org/b") return redirectResponse("https://www.rotarygbi.org/c");
      return new Response("<rss><channel><title>x</title></channel></rss>", { status: 200 });
    });
    const result = await fetchFeed("https://www.rotary.org/a", "s");
    expect(result.notModified).toBe(false);
    expect(seen).toEqual([
      "https://www.rotary.org/a",
      "https://rotary.org/b",
      "https://www.rotarygbi.org/c",
    ]);
    expect(result.url).toBe("https://www.rotarygbi.org/c");
  });

  it("rejects a redirect without a Location header", async () => {
    restore = mockFetch(async () => new Response(null, { status: 301 }));
    await expect(fetchFeed("https://www.rotary.org/feed", "s")).rejects.toThrow(
      /without Location/,
    );
  });

  it("validates the final response URL, not just the initial one", async () => {
    // fetch impl returns a Response whose .url is off-allowlist (simulates
    // a platform-resolved final URL that drifted off the allowlist).
    restore = mockFetch(async () => {
      const response = new Response("<rss/>", { status: 200 });
      Object.defineProperty(response, "url", {
        value: "https://cdn.evil.example/feed",
      });
      return response;
    });
    await expect(fetchFeed("https://www.rotary.org/feed", "s")).rejects.toThrow(
      /cdn.evil.example.*not in allowlist/,
    );
  });

  it("uses the documented default allowlist", () => {
    expect(FEED_ALLOWED_HOSTS).toContain("www.rotary.org");
    expect(FEED_ALLOWED_HOSTS).toContain("rotary-ribi.org");
  });
});

describe("fetchFeed error typing is preserved", () => {
  let restore: (() => void) | undefined;
  afterEach(() => restore?.());

  it("surfaces HTTP errors as FeedFetchError", async () => {
    restore = mockFetch(async () => new Response("nope", { status: 503 }));
    await expect(fetchFeed("https://www.rotary.org/feed", "s")).rejects.toMatchObject({
      code: "FEED_FETCH_ERROR",
      status: 503,
    });
  });

  it("rejects with FeedFetchError type for off-allowlist redirects", async () => {
    restore = mockFetch(async () => redirectResponse("https://evil.example/x"));
    await expect(fetchFeed("https://www.rotary.org/feed", "s")).rejects.toThrow(
      FeedFetchError,
    );
  });
});