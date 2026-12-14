import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { PageHeader } from "@/components/sections/page-header";
import { PhotoTile } from "@/components/sections/photo-tile";
import { ProjectCard } from "@/components/sections/cards";
import { BentoGrid } from "@/components/creative/bento-grid";
import { AREAS_OF_WORK } from "@/lib/content/site";
import { getPublishedProjects } from "@/lib/content/access";
import { PROJECTS } from "@/lib/content/data";

// CMS-backed content: no static prerender; revalidate per request.
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Our Work",
  description:
    "Projects and campaigns by Kimbolton Castle Rotary Club across community, youth, environment and international work.",
};

/** Photographic hero image per area of work, from the approved asset register. */
const AREA_IMAGE: Record<string, { src: string; alt: string; caption: string }> = {
  community: {
    src: "/images/rotary/pond-pic-1.jpg",
    alt: "Volunteers in winter coats digging a muddy pond bed with spades, earth pile behind, bare trees and village houses beyond",
    caption: "Club volunteers at the pond restoration dig",
  },
  youth: {
    src: "/images/rotary/ryla-funboats.jpg",
    alt: "Young people in wetsuits and life jackets prepare bright orange-yellow-pink striped training sailboats on the shore of Grafham Water",
    caption: "RYLA 2026 team at the dinghy dock, Grafham Water",
  },
  environment: {
    src: "/images/rotary/young-environmentalist-awards.jpg",
    alt: "Group of about twenty-five people from young children to adults on stone steps of a columned building; front row of girls in yellow shirts hold up white certificates",
    caption: "KCRC Young Environmentalist Awards group",
  },
  international: {
    src: "/images/rotary/zambia-school.png",
    alt: "A group in vibrant chitenge garments and a boy in a red shirt hold a chalkboard sign reading 'THANK YOU ROTARY CLUB KIMBOLTON CASTLE & DISTRICT 1070' in a rural Zambian schoolroom",
    caption: "Thank-you sign at the supported Zambian school",
  },
};

/**
 * Our Work landing page per the W5 brief §9.2: a photographic bento of the
 * four areas of work (where / why / what per tile), then the full project
 * directory. Tiles are links; no hover-only discovery.
 */
export default async function OurWorkPage() {
  await connection();
  // W5E §12: CMS projects are authoritative; the static registry is the
  // fallback so directory links for non-CMS projects never 404.
  const cmsProjects = await getPublishedProjects();
  const cmsSlugs = new Set(cmsProjects.map((p) => p.slug));
  const projects = [
    ...cmsProjects,
    ...PROJECTS.filter((p) => !cmsSlugs.has(p.slug)),
  ];

  return (
    <>
      <PageHeader
        title="Our work"
        lede="Every project we run or support, organised by the four areas of Rotary service."
      />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <section aria-labelledby="areas-heading">
          <h2
            id="areas-heading"
            className="font-heading text-section font-bold text-deep-navy"
          >
            Four areas of service
          </h2>
          <BentoGrid className="mt-6">
            {AREAS_OF_WORK.map((area) => {
              const image = AREA_IMAGE[area.slug]!;
              return (
                <PhotoTile
                  key={area.slug}
                  href={`/our-work/${area.slug}`}
                  src={image.src}
                  alt={image.alt}
                  title={area.title}
                  where={
                    area.slug === "international"
                      ? "Zambia · disaster relief worldwide"
                      : "Kimbolton and neighbours"
                  }
                  why={area.blurb}
                  what={`Explore ${area.title.toLowerCase()} projects, outcomes and partners.`}
                  caption={image.caption}
                  credit="KCRC archive"
                />
              );
            })}
          </BentoGrid>
        </section>

        <section aria-labelledby="directory-heading" className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="directory-heading"
              className="font-heading text-section font-bold text-deep-navy"
            >
              Project directory
            </h2>
            <Link
              href="/our-work/impact"
              className="text-sm font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            >
              Our impact →
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}