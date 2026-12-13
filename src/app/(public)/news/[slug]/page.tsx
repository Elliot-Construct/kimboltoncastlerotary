import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { NEWS, getNews } from "@/lib/content/data";
import { formatDate } from "@/lib/format";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return NEWS.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = getNews(slug);
  return {
    title: item?.title ?? "News",
    description: item?.summary,
  };
}

export default async function NewsArticlePage({ params }: Props) {
  const { slug } = await params;
  const item = getNews(slug);
  if (!item) notFound();

  // External items link out to the original site; no duplicate indexable page.
  if (item.source !== "club" && item.url) {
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
      <p className="mt-6 max-w-prose text-lg text-charcoal">{item.summary}</p>
      <div className="mt-8">
        <Button asChild variant="outline">
          <Link href="/contact">Get in touch about this story</Link>
        </Button>
      </div>
    </article>
  );
}