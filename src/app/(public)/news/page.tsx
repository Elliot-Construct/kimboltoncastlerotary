import type { Metadata } from "next";
import Image from "next/image";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { NewsCard, EventCard } from "@/components/sections/cards";
import { PageHeader } from "@/components/sections/page-header";
import { AnimatedList } from "@/components/creative/animated-list";
import { getPublishedNews, getPublicEvents, getImportedNews } from "@/lib/content/access";
import {
  EVENTS,
  newsBySource,
  type NewsItem,
} from "@/lib/content/data";
import { getFeedStore, getSourceConfigs } from "@/jobs/feed-sync";
import { SOURCE_CONFIG_BY_ID } from "@/lib/feeds/source-config";
import { formatDate, todayIso } from "@/lib/format";

// CMS-backed content: no static prerender; revalidate per request.
export const revalidate = 0;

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

/** Wider-Rotary sections per W6 brief §10.3, with curated fallbacks. */
const WIDER_SECTIONS: {
  source: NewsItem["source"];
  title: string;
  blurb: string;
  fallback: { label: string; url: string };
}[] = [
  {
    source: "district",
    title: "District 1070",
    blurb: "News from Rotary in the East Midlands.",
    fallback: {
      label: "District 1070 website",
      url: "https://rotary-ribi.org/districts/homepage.php?DistrictNo=1070",
    },
  },
  {
    source: "gbi",
    title: "Rotary Great Britain & Ireland",
    blurb: "National news and public campaigns.",
    fallback: { label: "Rotary GB&I news", url: "https://www.rotarygbi.org/news/" },
  },
  {
    source: "international",
    title: "Rotary International",
    blurb: "International news and campaigns.",
    fallback: { label: "Rotary International", url: "https://www.rotary.org/" },
  },
];

/** First-party news from the CMS, local-first (W5E §12: CMS authoritative). */
async function clubNewsFromCms(): Promise<NewsItem[]> {
  const docs = await getPublishedNews({ limit: 50 });
  return docs.map((doc) => ({
    slug: doc.slug,
    title: doc.title,
    summary: doc.summary,
    source: "club" as const,
    sourceLabel: doc.sourceLabel,
    publishedAt: doc.publishedAt,
    url: `/news/${doc.slug}`,
  }));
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
    const fromStore = entries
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
    if (fromStore.length) return fromStore;
    // Store cold or empty: read the durable imported-items collection directly.
    const [gbi, intl] = await Promise.all([
      getImportedNews("gbi"),
      getImportedNews("international"),
    ]);
    return [...gbi, ...intl];
  } catch {
    return []; // Feed store cold: external section simply empty.
  }
}

export default async function NewsPage({ searchParams }: Props) {
  await connection();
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

/** Compact external headline row: title link out, date, source attribution.
 *  Rendered inside AnimatedList, which supplies the <li> wrapper. */
function ExternalHeadline({ item }: { item: NewsItem }) {
  return (
    <div className="border-b border-border py-3 last:border-b-0">
      <a
        href={item.url}
        rel="noopener noreferrer"
        target="_blank"
        className="font-medium text-deep-navy underline-offset-4 hover:text-brand-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
      >
        {item.title} ↗
      </a>
      <p className="mt-1 text-meta text-muted-foreground">
        <time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time>
        {" · "}Source: {item.sourceLabel}
      </p>
    </div>
  );
}

async function NewsHub({ searchParams }: Props) {
  const params = await searchParams;
  const source = SOURCES.some((s) => s.value === params.source)
    ? (params.source as NewsItem["source"] | "all")
    : "all";

  const [staticItems, cmsItems, feedItems, cmsEvents] = await Promise.all([
    Promise.resolve(newsBySource("all")),
    clubNewsFromCms(),
    externalNews(),
    getPublicEvents({ limit: 20 }),
  ]);

  // Local-first: club stories (static + CMS) ahead of external headlines.
  const club = [...staticItems.filter((n) => n.source === "club"), ...cmsItems].filter(
    (n, i, arr) => arr.findIndex((m) => m.slug === n.slug) === i,
  );
  const external = feedItems.filter(
    (n, i, arr) => arr.findIndex((m) => m.slug === n.slug) === i,
  );
  // Static curated external links (magazine editions, national news pages)
  // join the feed items in their buckets.
  const curatedExternal = staticItems.filter((n) => n.source !== "club");

  const showAll = source === "all";
  const clubVisible = showAll || source === "club";

  // Featured local story: most recent club story with a photograph, else the
  // most recent club story (§10.1 — dominant lead story).
  const featured =
    club.find((n) => n.image) ?? club[0] ?? null;
  const supporting = club.filter((n) => n.slug !== featured?.slug).slice(0, 4);

  // Upcoming events preview (§10.1 item 3).
  const today = todayIso();
  const upcoming = [
    ...cmsEvents.filter((e) => !e.cancelled && e.startsAt >= today),
    ...EVENTS.filter((e) => !e.cancelled && e.startsAt >= today),
  ]
    .filter((e, i, arr) => arr.findIndex((m) => m.slug === e.slug) === i)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .slice(0, 3);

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

        <div data-testid="news-results" className="space-y-14">
          {/* 1–2. Featured local story + supporting club stories (§10.1) */}
          {clubVisible ? (
            featured ? (
              <section aria-labelledby="featured-story-heading">
                <h2
                  id="featured-story-heading"
                  className="sr-only"
                >
                  Featured club story
                </h2>
                <article className="overflow-hidden rounded-xl border border-border bg-card">
                  {featured.image ? (
                    <div className="relative aspect-[21/9] w-full overflow-hidden bg-muted">
                      <Image
                        src={featured.image.src}
                        alt={featured.image.alt}
                        fill
                        sizes="(max-width: 72rem) 100vw, 72rem"
                        className="object-cover"
                        priority
                      />
                    </div>
                  ) : null}
                  <div className="p-6 sm:p-8">
                    <p className="text-meta font-semibold uppercase tracking-wide text-brand-blue">
                      {featured.topic ?? "Club news"}
                    </p>
                    <h3 className="mt-2 font-heading text-section font-bold text-deep-navy">
                      <Link
                        href={`/news/${featured.slug}`}
                        className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                      >
                        {featured.title}
                      </Link>
                    </h3>
                    <p className="mt-1 text-meta text-muted-foreground">
                      <time dateTime={featured.publishedAt}>
                        {formatDate(featured.publishedAt)}
                      </time>
                      {featured.author ? ` · ${featured.author}` : ""}
                    </p>
                    <p className="kcrc-prose-measure mt-3 text-body text-charcoal">
                      {featured.summary}
                    </p>
                    <Link
                      href={`/news/${featured.slug}`}
                      className="mt-4 inline-block text-sm font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                    >
                      Read the full story →
                    </Link>
                  </div>
                </article>
              </section>
            ) : null
          ) : null}

          {clubVisible && supporting.length > 0 ? (
            <section aria-labelledby="club-stories-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="club-stories-heading"
                  className="font-heading text-section font-bold text-deep-navy"
                >
                  More club stories
                </h2>
                <Link
                  href="/news?source=club"
                  className="text-sm font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                >
                  All club news →
                </Link>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {supporting.map((item) => (
                  <NewsCard key={item.slug} item={item} />
                ))}
              </div>
            </section>
          ) : null}

          {/* 3. Upcoming events preview (§10.1) */}
          {showAll && upcoming.length > 0 ? (
            <section aria-labelledby="events-preview-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="events-preview-heading"
                  className="font-heading text-section font-bold text-deep-navy"
                >
                  Coming up
                </h2>
                <Link
                  href="/whats-on"
                  className="text-sm font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                >
                  Full calendar →
                </Link>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {upcoming.map((event) => (
                  <EventCard key={event.slug} event={event} />
                ))}
              </div>
            </section>
          ) : null}

          {/* 4. Wider Rotary sections (§10.3): honest empty handling */}
          {WIDER_SECTIONS.filter(
            (s) => showAll || source === s.source,
          ).map((section) => {
            const items = [
              ...external.filter((n) => n.source === section.source),
              ...curatedExternal.filter((n) => n.source === section.source),
            ]
              .filter(
                (n, i, arr) => arr.findIndex((m) => m.slug === n.slug) === i,
              )
              .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
              .slice(0, 5);
            return (
              <section
                key={section.source}
                aria-labelledby={`wider-${section.source}-heading`}
              >
                <h2
                  id={`wider-${section.source}-heading`}
                  className="font-heading text-section font-bold text-deep-navy"
                >
                  {section.title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {section.blurb}
                </p>
                {items.length > 0 ? (
                  <AnimatedList
                    className="mt-4"
                    items={items.map((item) => (
                      <ExternalHeadline key={item.slug} item={item} />
                    ))}
                  />
                ) : (
                  <p className="mt-4 text-sm text-charcoal">
                    No approved syndicated items from {section.title} right now
                    — follow{" "}
                    <a
                      href={section.fallback.url}
                      rel="noopener noreferrer"
                      target="_blank"
                      className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                    >
                      {section.fallback.label} ↗
                    </a>{" "}
                    for the latest.
                  </p>
                )}
              </section>
            );
          })}

          {/* 5–6. Further discovery (§10.1) */}
          <section
            aria-labelledby="discovery-heading"
            className="border-t border-border pt-6"
          >
            <h2
              id="discovery-heading"
              className="sr-only"
            >
              Keep exploring
            </h2>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link
                href="/news-and-events"
                className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                News & Events hub
              </Link>
              <Link
                href="/whats-on"
                className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                Public calendar
              </Link>
              <a
                href="/rss.xml"
                className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                RSS feed
              </a>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}