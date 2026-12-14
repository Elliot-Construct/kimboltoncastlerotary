import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import { AREAS_OF_WORK, type AreaOfWorkSlug } from "@/lib/content/site";
import { getProjectBySlug } from "@/lib/content/access";
import { PROJECTS } from "@/lib/content/data";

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

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { href: "/our-work", label: "Our Work" },
          ...(area
            ? [{ href: `/our-work/${area.slug}`, label: CATEGORY_TITLES[area.slug] }]
            : []),
          { label: project.title },
        ]}
      />

      <h1 className="mt-4 font-heading text-3xl font-bold text-deep-navy sm:text-4xl">
        {project.title}
      </h1>
      <p className="mt-2 text-sm uppercase tracking-wide text-muted-foreground">
        {project.status}
        {project.location ? ` · ${project.location}` : ""}
      </p>

      <div className="mt-6 space-y-4">
        {project.body.map((paragraph, index) => (
          <p key={index} className="max-w-prose text-charcoal">
            {paragraph}
          </p>
        ))}
      </div>

      {project.partners && project.partners.length > 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Partners: {project.partners.join(", ")}
        </p>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/get-involved">Get involved</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/contact">Ask us about it</Link>
        </Button>
      </div>

      <RelatedLinks
        title="Related projects"
        links={[
          ...related.map((p) => ({
            href: `/our-work/${p.category}/${p.slug}`,
            label: p.title,
          })),
          { href: `/our-work/${project.category}`, label: `All ${CATEGORY_TITLES[project.category]} projects` },
        ]}
      />
    </article>
  );
}