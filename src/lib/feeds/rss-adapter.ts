import type { FeedEntry, FeedSource } from "./schema";
import { makeNewsItem, type FeedAdapter, type FetchStats } from "./adapter";
import { fetchFeed, type ConditionalGetState, type FeedHttpRequestOptions } from "./http";
import { logFeed } from "./log";
import { parseRssItems } from "./xml";

/**
 * RSS 2.0 adapter for rotary.org/rss.xml and rotarygbi.org/feed/
 * (docs/source-registry.md). XXE off via the scoped tokenizer in xml.ts;
 * size/time caps and conditional GET via fetchFeed.
 *
 * Dropped items are counted and logged (W3 silent-failure #4/#15) so a
 * fully-broken feed is visible instead of looking "not-modified".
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
  let stats: FetchStats = { fetched: 0, dropped: 0 };

  const drop = (reason: string) => {
    stats.dropped += 1;
    logFeed("warn", "dropped item", { source, reason });
  };

  return {
    source,
    kind: "news",
    stats: () => stats,
    async fetch(): Promise<FeedEntry[]> {
      const response = await fetchFeed(url, source, {
        ...options,
        conditional,
      });
      if (response.notModified) {
        // Nothing changed publisher-side; keep existing store contents.
        stats = { fetched: 0, dropped: 0 };
        return [];
      }
      conditional = {
        ...(response.etag ? { etag: response.etag } : {}),
        ...(response.lastModified ? { lastModified: response.lastModified } : {}),
      };
      const items = parseRssItems(response.body);
      stats = { fetched: items.length, dropped: 0 };
      const entries: FeedEntry[] = [];
      for (const item of items) {
        let link: string | undefined = item.link;
        if (!link && baseUrl && item.guid) {
          try {
            link = new URL(item.guid, baseUrl).toString();
          } catch {
            link = undefined;
          }
        }
        if (!item.title || !link) {
          drop(`missing title/link (guid=${item.guid ?? "none"})`);
          continue;
        }
        // Never fabricate a publication date (W3 silent-failure #11):
        // undated items are dropped, not sorted to the top as "now".
        if (!item.pubDate) {
          drop(`no pubDate: "${item.title.slice(0, 80)}"`);
          continue;
        }
        const entry = makeNewsItem(
          {
            source,
            title: item.title,
            url: link,
            publishedAt: item.pubDate,
            summary: item.description,
            externalId: item.guid ?? link,
          },
          drop,
        );
        if (entry) entries.push(entry);
      }
      return entries;
    },
  };
}