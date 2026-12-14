import { connection } from "next/server";

import { getFirstPartyNews } from "@/lib/feeds/syndication";
import { toRfc822 } from "@/lib/feeds/time";
import { SITE_URL, siteUrl } from "@/lib/site";

/**
 * /rss.xml — first-party syndication feed (§13.7, ADR-0004).
 *
 * Approved, published FIRST-PARTY club news only; imported external
 * content never appears here (it lives on the /news hub with
 * attribution). Local-only: never fetches upstream at request time.
 * Correct MIME, stable GUIDs per entry, and an X-Freshness header that
 * goes stale/failed when the CMS query fails and last-good data is
 * served (§13.6).
 */

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function stableGuid(slug: string): string {
  return `kimboltoncastlerotary:news:${slug}`;
}

export async function GET(): Promise<Response> {
  await connection(); // per-request rendering; CMS contents change with publication
  const { items, freshness } = await getFirstPartyNews();
  const now = new Date();

  const xmlItems = items
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, 50)
    .map((item) => {
      const guid = stableGuid(item.slug);
      const summaryParts = [
        item.summary,
        item.author ? `By ${item.author}` : undefined,
      ].filter(Boolean);
      return [
        "    <item>",
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(siteUrl(item.url))}</link>`,
        `      <guid isPermaLink="false">${escapeXml(guid)}</guid>`,
        item.publishedAt
          ? `      <pubDate>${toRfc822(item.publishedAt)}</pubDate>`
          : "",
        summaryParts.length > 0
          ? `      <description>${escapeXml(summaryParts.join(" — "))}</description>`
          : "",
        "      <source url=\"" + escapeXml(SITE_URL) + "\">Kimbolton Castle Rotary Club</source>",
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Kimbolton Castle Rotary Club — news</title>
    <link>${SITE_URL}</link>
    <description>First-party club news, approved and published. Wider-Rotary headlines live on the news hub with attribution.</description>
    <language>en-GB</language>
    <lastBuildDate>${toRfc822(now.toISOString())}</lastBuildDate>
    <atom:link rel="self" href="${siteUrl("/rss.xml")}" type="application/rss+xml"/>
${xmlItems}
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