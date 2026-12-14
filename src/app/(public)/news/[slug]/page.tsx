import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getPublishedNews, getNewsBySlug } from "@/lib/content/access";
import { NEWS, getNews } from "@/lib/content/data";
import { formatDate } from "@/lib/format";

interface Props {
  params: Promise<{ slug: string }>;
}

/**
 * W5E §12.3: canonical /news/[slug] resolved from the CMS. Static params
 * come from published docs; the static registry remains a fallback for
 * legacy seeded slugs when the CMS is unreachable or empty.
 */
export async function generateStaticParams() {
  const published = await getPublishedNews({ limit: 200 });
  const slugs = new Set(published.map((n) => n.slug));
  for (const item of NEWS) {
    if (item.source === "club") slugs.add(item.slug);
  }
  return [...slugs].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = (await getNewsBySlug(slug)) ?? getNews(slug);
  return {
    title: item?.title ?? "News",
    description: item?.summary,
  };
}

export default async function NewsArticlePage({ params }: Props) {
  const { slug } = await params;
  // CMS is authoritative; static registry is the degraded fallback.
  const cmsItem = await getNewsBySlug(slug);
  const item = cmsItem ?? getNews(slug);
  if (!item) notFound();
  const image = cmsItem?.image;

  // External items link out to the original site; no duplicate indexable page.
  if (item.source !== "club" && item.url && !item.url.startsWith("/")) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-sm text-muted-foreground">
          This story lives on the {item.sourceLabel} website.
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-deep-navy">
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
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/news" className="hover:underline">
          ← News &amp; Stories
        </Link>
      </nav>
      <h1 className="mt-4 font-heading text-3xl font-bold text-deep-navy sm:text-4xl">
        {item.title}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        <time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time>
        {item.author ? ` · ${item.author}` : ""} · {item.sourceLabel}
      </p>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image.url}
          alt={image.alt ?? item.title}
          className="mt-6 w-full rounded-xl"
        />
      ) : null}
      <p className="mt-6 max-w-prose text-lg text-charcoal">{item.summary}</p>
      <div className="mt-8">
        <Button asChild variant="outline">
          <Link href="/contact">Get in touch about this story</Link>
        </Button>
      </div>
    </article>
  );
}