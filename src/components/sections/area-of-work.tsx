import type { ReactNode } from "react";
import Link from "next/link";
import { ProjectCard } from "@/components/sections/cards";
import { PageHeader } from "@/components/sections/page-header";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import { AREAS_OF_WORK, type AreaOfWorkSlug } from "@/lib/content/site";
import { projectsByCategory } from "@/lib/content/data";

/** Shared template for the four area-of-work pages (PLAN §4). */
export function AreaOfWorkPage({
  slug,
  intro,
}: {
  slug: AreaOfWorkSlug;
  intro: string;
}) {
  const area = AREAS_OF_WORK.find((a) => a.slug === slug);
  const projects = projectsByCategory(slug);
  if (!area) return null;

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/our-work", label: "Our Work" },
            { label: area.title },
          ]}
        />
      </div>
      <PageHeader title={area.title} lede={intro} />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <nav aria-label="Areas of work" className="mb-8 flex flex-wrap gap-2">
          {AREAS_OF_WORK.map((a) => (
            <Link
              key={a.slug}
              href={`/our-work/${a.slug}`}
              aria-current={a.slug === slug ? "page" : undefined}
              className={`rounded-full border px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue ${
                a.slug === slug
                  ? "border-brand-navy bg-brand-navy text-white"
                  : "border-border bg-card text-charcoal hover:border-brand-blue"
              }`}
            >
              {a.title}
            </Link>
          ))}
          <Link
            href="/our-work/impact"
            className="rounded-full border border-border bg-card px-3 py-1.5 text-sm text-charcoal hover:border-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            Impact
          </Link>
        </nav>
        {projects.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        ) : (
          <p className="text-charcoal">
            Projects in this area are being documented — check back soon, or
            see <Link href="/our-work" className="text-brand-blue hover:underline">all our work</Link>.
          </p>
        )}
        <RelatedLinks
          title="More from our work"
          links={[
            { href: "/our-work", label: "All our work" },
            { href: "/our-work/impact", label: "Our impact" },
            { href: "/get-involved", label: "Get involved" },
          ]}
        />
      </div>
    </>
  );
}

export function ProjectDetail({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-3xl px-4 py-12">{children}</div>;
}