import type { FeedEntry, FeedSource } from "./schema";
import { makeNewsItem, type FeedAdapter } from "./adapter";
import { fetchFeed, type ConditionalGetState, type FeedHttpRequestOptions } from "./http";
import { parseRssItems } from "./xml";

/**
 * RSS 2.0 adapter for rotary.org/rss.xml and rotarygbi.org/feed/
 * (docs/source-registry.md). XXE off via the scoped tokenizer in xml.ts;
 * size/time caps and conditional GET via fetchFeed.
 */

export interface RssAdapterOptions extends FeedHttpRequestOptions {
  source: FeedSource;
  url: string;
  /** Base for resolving relative links, when a feed omits them. */
  baseUrl?: string;
}

export function createRssAdapter(options: RssAdapterOptions): FeedAdapter {
  const { source, url, baseUrl } = options;
  let conditional: ConditionalGetState = {};

  return {
    source,
    kind: "news",
    async fetch(): Promise<FeedEntry[]> {
      const response = await fetchFeed(url, source, {
        ...options,
        conditional,
      });
      if (response.notModified) {
        // Nothing changed publisher-side; keep existing store contents.
        return [];
      }
      conditional = {
        ...(response.etag ? { etag: response.etag } : {}),
        ...(response.lastModified ? { lastModified: response.lastModified } : {}),
      };
      const items = parseRssItems(response.body);
      const entries: FeedEntry[] = [];
      for (const item of items) {
        const link = item.link ?? (baseUrl ? new URL(item.guid ?? "", baseUrl).toString() : undefined);
        if (!item.title || !link) continue; // untrusted input: skip, don't sink
        const entry = makeNewsItem({
          source,
          title: item.title,
          url: link,
          publishedAt: item.pubDate ?? new Date().toISOString(),
          summary: item.description,
          externalId: item.guid ?? link,
        });
        if (entry) entries.push(entry);
      }
      return entries;
    },
  };
}