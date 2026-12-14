import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { NewsCard } from "@/components/sections/cards";
import { PageHeader } from "@/components/sections/page-header";
import { newsBySource, type NewsItem } from "@/lib/content/data";
import { getFeedStore, getSourceConfigs } from "@/jobs/feed-sync";
import { SOURCE_CONFIG_BY_ID } from "@/lib/feeds/source-config";

export const metadata: Metadata = {
  title: "News & Stories",
  description:
    "Club news first, then curated headlines from District 1070, Rotary GB&I and Rotary International.",
};

interface Props {
  searchParams: Promise<{ source?: string }>;
}

const SOURCES: { value: NewsItem["source"] | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "club", label: "Club" },
  { value: "district", label: "District 1070" },
  { value: "gbi", label: "GB&I" },
  { value: "international", label: "International" },
];

/** Feed source id → hub source bucket. */
const FEED_SOURCE_BUCKET: Record<string, NewsItem["source"]> = {
  "rotary-international": "international",
  "rotary-gbi": "gbi",
};

/** First-party news from the CMS, local-first. */
async function clubNewsFromCms(): Promise<NewsItem[]> {
  try {
    const { getPayload } = await import("payload");
    const { default: config } = await import("@/payload/payload.config");
    const payload = await getPayload({ config });
    const { docs } = await payload.find({
      collection: "news",
      where: { status: { equals: "published" } },
      sort: "-publishedDate",
      limit: 50,
      depth: 0,
    });
    return docs.map((doc) => ({
      slug: String(doc.slug ?? doc.id),
      title: String(doc.title ?? ""),
      summary: String(doc.summary ?? ""),
      source: "club" as const,
      sourceLabel: "Club",
      publishedAt: String(doc.publishedDate ?? doc.createdAt ?? ""),
      url: `/news/${String(doc.slug ?? doc.id)}`,
    }));
  } catch {
    return []; // CMS unreachable: static club news still renders.
  }
}

/** External headlines from the durable feed store.
 *  Moderation (§13.4): approved items only — pending/hidden are absent
 *  from this public surface. Paused sources stop publishing. Imported
 *  content is attributed to its source. */
async function externalNews(): Promise<NewsItem[]> {
  try {
    const store = getFeedStore();
    const [entries, configs] = await Promise.all([
      store.listAll(),
      getSourceConfigs(),
    ]);
    const enabled = new Set(
      configs.filter((c) => c.enabled).map((c) => c.id),
    );
    return entries
      .filter((e) => e.entry.kind === "news")
      .filter((e) => e.moderationState === "approved")
      .filter((e) => enabled.has(e.entry.source))
      .map((e): NewsItem | null => {
        const bucket = FEED_SOURCE_BUCKET[e.entry.source];
        if (!bucket) return null;
        const attribution = SOURCE_CONFIG_BY_ID[e.entry.source]?.attribution;
        return {
          slug: e.entry.externalId ?? e.entry.url,
          title: e.entry.title,
          summary: e.entry.summary ?? "",
          source: bucket,
          sourceLabel: attribution ?? bucket,
          publishedAt: e.entry.publishedAt,
          url: e.entry.url,
        };
      })
      .filter((n): n is NewsItem => n !== null);
  } catch {
    return []; // Feed store cold: external section simply empty.
  }
}

export default async function NewsPage({ searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12">
          <p className="text-charcoal">Loading news…</p>
        </div>
      }
    >
      <NewsHub searchParams={searchParams} />
    </Suspense>
  );
}

async function NewsHub({ searchParams }: Props) {
  const params = await searchParams;
  const source = SOURCES.some((s) => s.value === params.source)
    ? (params.source as NewsItem["source"] | "all")
    : "all";

  const [staticItems, cmsItems, feedItems] = await Promise.all([
    Promise.resolve(newsBySource("all")),
    clubNewsFromCms(),
    externalNews(),
  ]);

  // Local-first: club stories (static + CMS) ahead of external headlines.
  const club = [...staticItems, ...cmsItems].filter(
    (n, i, arr) => arr.findIndex((m) => m.slug === n.slug) === i,
  );
  const external = feedItems.filter(
    (n, i, arr) => arr.findIndex((m) => m.slug === n.slug) === i,
  );
  const items =
    source === "all"
      ? [...club, ...external]
      : [...club, ...external].filter((n) => n.source === source);

  return (
    <>
      <PageHeader
        title="News & Stories"
        lede="One hub for club stories and verified headlines from across Rotary — every item attributed to its source."
      />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <nav aria-label="Filter by source" className="mb-8">
          <ul className="flex flex-wrap gap-2">
            {SOURCES.map((s) => (
              <li key={s.value}>
                <Link
                  href={s.value === "all" ? "/news" : `/news?source=${s.value}`}
                  aria-current={source === s.value ? "true" : undefined}
                  className={`inline-block rounded-full border px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue ${
                    source === s.value
                      ? "border-brand-navy bg-brand-navy text-white"
                      : "border-border bg-card text-charcoal hover:border-brand-blue"
                  }`}
                >
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {items.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <NewsCard key={item.slug} item={item} />
            ))}
          </div>
        ) : (
          <p className="text-charcoal">
            No stories from this source yet.{" "}
            <Link href="/news" className="text-brand-blue hover:underline">
              Show all sources
            </Link>
            .
          </p>
        )}
      </div>
    </>
  );
}