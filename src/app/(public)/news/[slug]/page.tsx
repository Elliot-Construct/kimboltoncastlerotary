import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import { getNewsBySlug, getPublishedNews, type CmsImage } from "@/lib/content/access";
import { NEWS, type ArticleImage } from "@/lib/content/data";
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

/** Normalise CMS and static images into one render shape. */
function toArticleImage(
  image: CmsImage | ArticleImage | undefined,
): ArticleImage | undefined {
  if (!image) return undefined;
  const src = "src" in image ? image.src : image.url;
  if (!src) return undefined;
  return {
    src,
    alt: image.alt ?? "",
    ...("caption" in image && image.caption ? { caption: image.caption } : {}),
    ...("portrait" in image && image.portrait ? { portrait: true } : {}),
    ...("credit" in image && image.credit ? { credit: image.credit } : {}),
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

  const image = toArticleImage(item.image);
  const body = item.body ?? [];
  const label = item.topic ?? "Club news";

  return (
    <article className="pb-16">
      <div className="kcrc-container-narrow pt-10">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/news-and-events", label: "News & Events" },
            { href: "/news", label: "News & Stories" },
            { label: item.title },
          ]}
        />
        {/* Category / section label (W6 brief §9.1) */}
        <p className="mt-4 text-meta font-semibold uppercase tracking-wide text-brand-blue">
          {label}
        </p>
        <h1 className="mt-2 font-heading text-page-title font-bold text-deep-navy">
          {item.title}
        </h1>
        <p className="mt-3 text-meta text-muted-foreground">
          <time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time>
          {item.author ? ` · ${item.author}` : ""} · {item.sourceLabel}
        </p>
      </div>

      {/* Feature photograph with caption and credit (§9.1) */}
      {image ? (
        <figure className="mt-8">
          <div className="kcrc-container">
            <div className={`relative overflow-hidden rounded-xl bg-muted ${image.portrait ? "mx-auto aspect-[3/4] max-w-sm" : "aspect-[16/9]"}`}>
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(max-width: 72rem) 100vw, 72rem"
                className="object-cover"
                priority
              />
            </div>
          </div>
          {image.caption || image.credit ? (
            <figcaption className="kcrc-container-narrow mt-2 text-meta text-muted-foreground">
              {image.caption ? `${image.caption}. ` : ""}
              {image.credit ? `Photo: ${image.credit}` : ""}
            </figcaption>
          ) : null}
        </figure>
      ) : null}

      {/* Constrained editorial reading measure (§9.1) */}
      <div className="kcrc-container-narrow mt-8">
        <p className="kcrc-prose-measure text-body font-medium text-deep-navy">
          {item.summary}
        </p>
        <div className="kcrc-prose-measure mt-6 space-y-5 text-body text-charcoal">
          {body.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        {/* Contextual links (§9.1): onward routes from this story */}
        <div className="mt-10 flex flex-wrap gap-3 border-t border-border pt-6">
          <Button asChild>
            <Link href="/news">All news & stories</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/contact">Get in touch about this story</Link>
          </Button>
        </div>
      </div>

      <div className="kcrc-container-narrow">
        <RelatedLinks
          title="More club news"
          links={[
            ...related.map((n) => ({ href: `/news/${n.slug}`, label: n.title })),
            { href: "/news-and-events", label: "News & Events" },
          ]}
        />
      </div>
    </article>
  );
}