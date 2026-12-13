import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AREAS_OF_WORK, type AreaOfWorkSlug } from "@/lib/content/site";
import { PROJECTS, getProject } from "@/lib/content/data";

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
  const { category, slug } = await params;
  const project = getProject(category, slug);
  return {
    title: project?.title ?? "Project",
    description: project?.summary,
  };
}

export default async function ProjectPage({ params }: Props) {
  const { category, slug } = await params;
  const project = getProject(category, slug);
  if (!project) notFound();

  const area = AREAS_OF_WORK.find((a) => a.slug === project.category);

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <ol className="flex flex-wrap gap-1">
          <li>
            <Link href="/our-work" className="hover:underline">
              Our Work
            </Link>
          </li>
          {area ? (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={`/our-work/${area.slug}`} className="hover:underline">
                  {CATEGORY_TITLES[area.slug]}
                </Link>
              </li>
            </>
          ) : null}
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-foreground">
            {project.title}
          </li>
        </ol>
      </nav>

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
    </article>
  );
}