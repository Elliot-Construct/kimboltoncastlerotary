import { connection } from "next/server";

import { getFeedCache, getFeedStore } from "@/jobs/feed-sync";
import { worstLabel } from "@/lib/feeds/cache";
import { FEED_SOURCES } from "@/lib/feeds/schema";
import { formatLondon, toRfc822 } from "@/lib/feeds/time";
import { SITE_URL, siteUrl } from "@/lib/site";

/**
 * /rss.xml — local mirror feed (ADR-0004).
 *
 * Local-only: renders from the ingestion store/cache, never fetches
 * upstream at request time. Correct MIME, stable GUIDs per entry, and an
 * X-Freshness header from the last-good cache label.
 */

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function stableGuid(identityKey: string): string {
  return `kimboltoncastlerotary:${identityKey}`;
}

export async function GET(): Promise<Response> {
  await connection(); // per-request rendering; store contents change with ingestion
  const store = getFeedStore();
  const cache = getFeedCache();
  const entries = await store.listAll();
  const now = new Date();

  const items = entries
    .filter((stored) => !("cancelled" in stored.entry) || !stored.entry.cancelled)
    .sort(
      (a, b) =>
        Date.parse(b.entry.publishedAt) - Date.parse(a.entry.publishedAt),
    )
    .slice(0, 50)
    .map((stored) => {
      const entry = stored.entry;
      const guid = stableGuid(
        entry.externalId ? `${entry.source}:${entry.externalId}` : `${entry.source}:hash:${stored.contentHash}`,
      );
      const summaryParts = [
        entry.summary,
        "kind" in entry && entry.kind === "event"
          ? `Starts ${formatLondon(entry.startAt)} (Europe/London)`
          : undefined,
      ].filter(Boolean);
      return [
        "    <item>",
        `      <title>${escapeXml(entry.title)}</title>`,
        `      <link>${escapeXml(entry.url)}</link>`,
        `      <guid isPermaLink="false">${escapeXml(guid)}</guid>`,
        `      <pubDate>${toRfc822(entry.publishedAt)}</pubDate>`,
        summaryParts.length > 0
          ? `      <description>${escapeXml(summaryParts.join(" — "))}</description>`
          : "",
        `      <source url="${escapeXml(entry.url)}">${escapeXml(entry.source)}</source>`,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  // Worst-of across all sources: one healthy feed must not mask a dead one
  // (W3 code-review M3 / silent-failure #7).
  const freshness = worstLabel(cache, FEED_SOURCES, now);
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Kimbolton Castle Rotary Club — news and events</title>
    <link>${SITE_URL}</link>
    <description>Aggregated Rotary news and District 1070 events, ingested per ADR-0004.</description>
    <language>en-GB</language>
    <lastBuildDate>${toRfc822(now.toISOString())}</lastBuildDate>
    <atom:link rel="self" href="${siteUrl("/rss.xml")}" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "X-Freshness": freshness,
      "Cache-Control": "public, max-age=300",
    },
  });
}