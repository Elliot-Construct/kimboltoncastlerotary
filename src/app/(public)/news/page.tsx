import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { NewsCard } from "@/components/sections/cards";
import { PageHeader } from "@/components/sections/page-header";
import { newsBySource, type NewsItem } from "@/lib/content/data";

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
  const items = newsBySource(source);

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