import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import { TracingBeam } from "@/components/creative/tracing-beam";
import { AREAS_OF_WORK, type AreaOfWorkSlug } from "@/lib/content/site";
import { getProjectBySlug, type CmsImage } from "@/lib/content/access";
import { PROJECTS, type ArticleImage } from "@/lib/content/data";

interface Props {
  params: Promise<{ category: string; slug: string }>;
}

const CATEGORY_TITLES: Record<AreaOfWorkSlug, string> = {
  community: "Community",
  youth: "Youth",
  environment: "Environment",
  international: "International",
};

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ category: p.category, slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project =
    (await getProjectBySlug(slug)) ?? PROJECTS.find((p) => p.slug === slug);
  return {
    title: project?.title ?? "Project",
    description: project?.summary,
  };
}

/** Normalise CMS media and static images into one render shape. */
function toArticleImage(
  image: ArticleImage | undefined,
  media: CmsImage[] | undefined,
): ArticleImage | undefined {
  if (image) return image;
  const first = media?.[0];
  if (!first) return undefined;
  return { src: first.url, alt: first.alt ?? "" };
}

export default async function ProjectPage({ params }: Props) {
  const { category, slug } = await params;
  // CMS first; static projects (data.ts) are the fallback so category-page
  // links for non-CMS items never 404 (W5H visual review finding).
  const project =
    (await getProjectBySlug(slug)) ??
    PROJECTS.find((p) => p.slug === slug && p.category === category);
  if (!project || project.category !== category) notFound();

  const area = AREAS_OF_WORK.find((a) => a.slug === project.category);
  const related = PROJECTS.filter(
    (p) => p.category === project.category && p.slug !== project.slug,
  ).slice(0, 3);

  const image = toArticleImage(
    project.image,
    (project as { media?: CmsImage[] }).media,
  );
  const sections = project.sections ?? [];
  const bodyParagraphs = project.body ?? [];
  const paragraphCount =
    bodyParagraphs.length +
    sections.reduce((sum, s) => sum + s.paragraphs.length, 0);
  // Tracing Beam only on sufficiently substantial articles (W6 brief §9.2).
  const substantial = paragraphCount >= 4;

  return (
    <article className="pb-16">
      <div className="kcrc-container-narrow pt-10">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/our-work", label: "Our Work" },
            ...(area
              ? [
                  {
                    href: `/our-work/${area.slug}`,
                    label: CATEGORY_TITLES[area.slug],
                  },
                ]
              : []),
            { label: project.title },
          ]}
        />
        {/* Category / section label (§9.2) */}
        <p className="mt-4 text-meta font-semibold uppercase tracking-wide text-brand-blue">
          {area ? CATEGORY_TITLES[area.slug] : "Project"}
        </p>
        <h1 className="mt-2 font-heading text-page-title font-bold text-deep-navy">
          {project.title}
        </h1>
        <p className="mt-3 text-meta text-muted-foreground">
          <span className="capitalize">{project.status}</span>
          {project.location ? ` · ${project.location}` : ""}
          {project.dates ? ` · ${project.dates}` : ""}
        </p>
      </div>

      {/* Feature photograph with caption and credit (§9.2) */}
      {image ? (
        <figure className="mt-8">
          <div className="kcrc-container">
            <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-muted">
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

      {/* Constrained editorial reading measure; Tracing Beam on the side of
          substantial articles only (§9.2). */}
      <div className="kcrc-container-narrow mt-8">
        <p className="kcrc-prose-measure text-body font-medium text-deep-navy">
          {project.summary}
        </p>
        <div className="relative mt-6">
          {substantial ? (
            <div
              aria-hidden="true"
              className="absolute -left-6 top-1 hidden h-[calc(100%-0.5rem)] w-1 lg:block"
            >
              <TracingBeam className="h-full w-full" />
            </div>
          ) : null}
          <div className="kcrc-prose-measure space-y-5 text-body text-charcoal">
            {bodyParagraphs.map((paragraph, index) => (
              <p key={`body-${index}`}>{paragraph}</p>
            ))}
            {sections.map((section, index) => (
              <section key={`section-${index}`} className="space-y-5">
                {section.heading ? (
                  <h2 className="font-heading text-card-title font-semibold text-deep-navy">
                    {section.heading}
                  </h2>
                ) : null}
                {section.paragraphs.map((paragraph, pIndex) => (
                  <p key={`section-${index}-${pIndex}`}>{paragraph}</p>
                ))}
              </section>
            ))}
          </div>
        </div>

        {project.author ? (
          <p className="kcrc-prose-measure mt-6 text-meta text-muted-foreground">
            {project.author}
          </p>
        ) : null}

        {project.partners && project.partners.length > 0 ? (
          <p className="kcrc-prose-measure mt-4 text-meta text-muted-foreground">
            Partners: {project.partners.join(", ")}
          </p>
        ) : null}

        {/* Opportunities to participate (§9.2) */}
        {project.participation && project.participation.length > 0 ? (
          <section
            aria-labelledby="participate-heading"
            className="kcrc-prose-measure mt-10 rounded-xl border border-border bg-card p-6"
          >
            <h2
              id="participate-heading"
              className="font-heading text-card-title font-semibold text-deep-navy"
            >
              Get involved
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-body text-charcoal">
              {project.participation.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/get-involved">Get involved</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/contact">Ask us about it</Link>
          </Button>
        </div>
      </div>

      <div className="kcrc-container-narrow">
        <RelatedLinks
          title="Related projects"
          links={[
            ...related.map((p) => ({
              href: `/our-work/${p.category}/${p.slug}`,
              label: p.title,
            })),
            {
              href: `/our-work/${project.category}`,
              label: `All ${CATEGORY_TITLES[project.category]} projects`,
            },
          ]}
        />
      </div>
    </article>
  );
}