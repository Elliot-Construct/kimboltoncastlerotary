import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/sections/page-header";
import { ProjectCard } from "@/components/sections/cards";
import { AREAS_OF_WORK } from "@/lib/content/site";
import { PROJECTS } from "@/lib/content/data";

export const metadata: Metadata = {
  title: "Our Work",
  description:
    "Projects and campaigns by Kimbolton Castle Rotary Club across community, youth, environment and international work.",
};

export default function OurWorkPage() {
  return (
    <>
      <PageHeader
        title="Our work"
        lede="Every project we run or support, organised by the four areas of Rotary service."
      />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <nav aria-label="Areas of work" className="mb-8 flex flex-wrap gap-2">
          {AREAS_OF_WORK.map((a) => (
            <Link
              key={a.slug}
              href={`/our-work/${a.slug}`}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-sm text-charcoal hover:border-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </div>
    </>
  );
}