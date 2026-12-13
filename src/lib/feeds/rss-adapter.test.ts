import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { createRssAdapter } from "./rss-adapter";
import { parseRssItems, decodeXmlEntities } from "./xml";
import { FeedParseError } from "./errors";

const fixture = (name: string) =>
  readFileSync(fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url)), "utf8");

describe("RSS parsing", () => {
  it("parses the sample feed: CDATA, entities, guid, pubDate", () => {
    const items = parseRssItems(fixture("rss-sample.xml"));
    expect(items).toHaveLength(2);
    expect(items[0]?.title).toBe("Club hands on project in Malawi");
    expect(items[0]?.description).toContain("installation & training");
    expect(items[1]?.title).toBe("Second <special> item");
    expect(items[1]?.guid).toBe("guid-2");
    expect(items[1]?.categories).toEqual(["Foundation"]);
  });

  it("rejects malformed XML", () => {
    expect(() => parseRssItems(fixture("rss-malformed.xml"))).toThrow(FeedParseError);
  });

  it("rejects DTD/ENTITY declarations (XXE guard)", () => {
    const xxe = `<?xml version="1.0"?><!DOCTYPE rss [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><rss><channel><item><title>&xxe;</title></item></channel></rss>`;
    expect(() => parseRssItems(xxe)).toThrow(/XXE guard/);
  });

  it("rejects non-RSS documents and empty feeds", () => {
    expect(() => parseRssItems("<html><body>not a feed</body></html>")).toThrow(FeedParseError);
    expect(() => parseRssItems("<rss><channel></channel></rss>")).toThrow(/no <item>/);
  });

  it("decodes numeric entities", () => {
    expect(decodeXmlEntities("&#65;&#x42;&amp;")).toBe("AB&");
  });
});

describe("RSS adapter end-to-end (stubbed fetch)", () => {
  it("maps feed items to normalised news entries", async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (() =>
      Promise.resolve(
        new Response(fixture("rss-sample.xml"), {
          status: 200,
          headers: { "content-type": "application/rss+xml", etag: '"v1"' },
        }),
      )) as typeof fetch;
    try {
      const adapter = createRssAdapter({
        source: "rotary-gbi",
        url: "https://www.rotarygbi.org/feed/",
      });
      const entries = await adapter.fetch();
      expect(entries).toHaveLength(2);
      expect(entries[0]?.kind).toBe("news");
      expect(entries[0]?.source).toBe("rotary-gbi");
      // pubDate "Tue, 09 Dec 2026 08:00:00 GMT" normalised to UTC ISO.
      expect(entries[0]?.publishedAt).toBe("2026-12-09T08:00:00.000Z");
      expect(entries[0]?.externalId).toBe(
        "https://www.rotary.org/en/news/club-hands-project-malawi",
      );
    } finally {
      globalThis.fetch = original;
    }
  });

  it("sends If-None-Match on the second run and returns [] on 304", async () => {
    const original = globalThis.fetch;
    const seenHeaders: Headers[] = [];
    globalThis.fetch = (( _url: unknown, init?: RequestInit) => {
      seenHeaders.push(new Headers(init?.headers));
      if (seenHeaders.length > 1) {
        return Promise.resolve(new Response(null, { status: 304 }));
      }
      return Promise.resolve(
        new Response(fixture("rss-sample.xml"), {
          status: 200,
          headers: { etag: '"v1"' },
        }),
      );
    }) as typeof fetch;
    try {
      const adapter = createRssAdapter({
        source: "rotary-international",
        url: "https://www.rotary.org/rss.xml",
      });
      await adapter.fetch();
      const second = await adapter.fetch();
      expect(second).toEqual([]);
      expect(seenHeaders[1]?.get("if-none-match")).toBe('"v1"');
    } finally {
      globalThis.fetch = original;
    }
  });
});