import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import { getNewsBySlug, getPublishedNews } from "@/lib/content/access";
import { NEWS } from "@/lib/content/data";
import { formatDate } from "@/lib/format";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return NEWS.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = (await getNewsBySlug(slug)) ?? NEWS.find((n) => n.slug === slug);
  return {
    title: item?.title ?? "News",
    description: item?.summary,
  };
}

export default async function NewsArticlePage({ params }: Props) {
  const { slug } = await params;
  // CMS first; static club stories (data.ts) are the fallback so listing
  // links for non-CMS items never 404 (W5H visual review finding).
  const item = (await getNewsBySlug(slug)) ?? NEWS.find((n) => n.slug === slug);
  if (!item) notFound();

  const related = (await getPublishedNews())
    .filter((n) => n.slug !== slug && n.source === "club")
    .slice(0, 3);

  // External items link out to the original site; no duplicate indexable page.
  if (item.source !== "club" && item.url) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-sm text-muted-foreground">
          This story lives on the {item.sourceLabel} website.
        </p>
        <h1 className="mt-2 font-heading text-page-title font-bold text-deep-navy">
          {item.title}
        </h1>
        <p className="mt-3 text-charcoal">{item.summary}</p>
        <div className="mt-6">
          <Button asChild>
            <a href={item.url} rel="noopener noreferrer" target="_blank">
              Read at {item.sourceLabel} ↗
            </a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { href: "/news-and-events", label: "News & Events" },
          { href: "/news", label: "News & Stories" },
          { label: item.title },
        ]}
      />
      <h1 className="mt-4 font-heading text-page-title font-bold text-deep-navy">
        {item.title}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        <time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time>
        {item.author ? ` · ${item.author}` : ""} · {item.sourceLabel}
      </p>
      <p className="mt-6 max-w-prose text-lg text-charcoal">{item.summary}</p>
      <div className="mt-8">
        <Button asChild variant="outline">
          <Link href="/contact">Get in touch about this story</Link>
        </Button>
      </div>

      <RelatedLinks
        title="More club news"
        links={[
          ...related.map((n) => ({ href: `/news/${n.slug}`, label: n.title })),
          { href: "/news", label: "All news & stories" },
        ]}
      />
    </article>
  );
}