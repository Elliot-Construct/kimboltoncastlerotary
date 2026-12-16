import type { Metadata } from "next";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/sections/page-header";
import { PhotoTile, PhotoCredit } from "@/components/sections/photo-tile";
import { ProjectCard } from "@/components/sections/cards";
import { BentoGrid } from "@/components/creative/bento-grid";
import { AREAS_OF_WORK, EXTERNAL_LINKS } from "@/lib/content/site";
import { getPublishedProjects, getSiteSettings } from "@/lib/content/access";
import { IMPACT_RECORDS, PROJECTS } from "@/lib/content/data";

// CMS-backed content: no static prerender; revalidate per request.
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Our Work",
  description:
    "Projects and campaigns by Kimbolton Castle Rotary Club across community, youth, environment and international work.",
};

/**
 * Photographic intro per area of work, from the approved asset register.
 * Focal points per W6 brief §7.2: subjects kept in frame at every crop.
 */
const AREA_IMAGE: Record<
  string,
  { src: string; alt: string; caption: string; focal: string; focalSm?: string }
> = {
  community: {
    src: "/images/rotary/pond-pic-1.jpg",
    alt: "Volunteers in winter coats digging a muddy pond bed with spades, earth pile behind, bare trees and village houses beyond",
    caption: "Club volunteers at the pond restoration dig",
    focal: "50% 55%",
    focalSm: "50% 60%",
  },
  youth: {
    src: "/images/rotary/ryla-funboats.jpg",
    alt: "Young people in wetsuits and life jackets prepare bright orange-yellow-pink striped training sailboats on the shore of Grafham Water",
    caption: "RYLA 2026 team at the dinghy dock, Grafham Water",
    focal: "50% 62%",
    focalSm: "50% 68%",
  },
  environment: {
    src: "/images/rotary/young-environmentalist-awards.jpg",
    alt: "Group of about twenty-five people from young children to adults on stone steps of a columned building; front row of girls in yellow shirts hold up white certificates",
    caption: "KCRC Young Environmentalist Awards group",
    focal: "50% 40%",
    focalSm: "50% 35%",
  },
  international: {
    src: "/images/rotary/zambia-school.png",
    alt: "A group in vibrant chitenge garments and a boy in a red shirt hold a chalkboard sign reading 'THANK YOU ROTARY CLUB KIMBOLTON CASTLE & DISTRICT 1070' in a rural Zambian schoolroom",
    caption: "Thank-you sign at the supported Zambian school",
    focal: "50% 45%",
  },
};

/**
 * Our Work landing page per the W6 brief §8.2: a photographic introduction,
 * asymmetric category navigation (bento with a featured-outcomes cell),
 * selected project stories, a distinct Country Fayre feature and the full
 * project directory. Tiles are links; no hover-only discovery.
 */
export default async function OurWorkPage() {
  await connection();
  const [settings, cmsProjects] = await Promise.all([
    getSiteSettings(),
    getPublishedProjects(),
  ]);
  // W5E §12: CMS projects are authoritative; the static registry is the
  // fallback so directory links for non-CMS projects never 404.
  const cmsSlugs = new Set(cmsProjects.map((p) => p.slug));
  const projects = [
    ...cmsProjects,
    ...PROJECTS.filter((p) => !cmsSlugs.has(p.slug)),
  ];
  const featured = projects.filter((p) => p.featured).slice(0, 2);
  const stories = (featured.length > 0 ? featured : projects).slice(0, 3);

  return (
    <>
      <PageHeader
        title="Our work"
        lede="Every project we run or support, organised by the four areas of Rotary service."
      />

      {/* 1. Photographic introduction: asymmetric image + editorial column */}
      <section
        aria-labelledby="work-intro-heading"
        className="mx-auto max-w-6xl px-4 py-12 lg:py-16"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          <figure className="lg:col-span-7">
            <div className="kcrc-image relative aspect-[4/3] overflow-hidden lg:aspect-[16/10]">
              <Image
                src="/images/rotary/fayre-volunteers.jpg"
                alt="Five smiling volunteers in yellow hi-vis vests stand on a grassy park site marked with pink course tape; one vest reads Rotary Club of Kimbolton Castle"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                style={{ "--focal": "50% 35%" } as CSSProperties}
                className="kcrc-focal object-cover"
              />
            </div>
            <PhotoCredit className="mt-2">
              KCRC volunteers at a community event. Photo: KCRC archive
            </PhotoCredit>
          </figure>
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-blue">
              What we do
            </p>
            <h2
              id="work-intro-heading"
              className="mt-2 font-editorial text-section text-deep-navy"
            >
              Four areas of service, one club
            </h2>
            <div className="kcrc-prose-measure mt-4 space-y-4 text-charcoal">
              <p>
                From a wildlife pond dug by the River Kym to a school in rural
                Zambia, our projects share one pattern: local people, practical
                help, verified outcomes.
              </p>
              <p>
                Everything below is documented — dates, partners and figures
                we can stand behind. Where a number isn&apos;t yet approved,
                we say so instead of guessing.
              </p>
            </div>
            <p className="mt-5">
              <Link
                href="/our-work/impact"
                className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                See our verified impact →
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* 2. Asymmetric category navigation + featured outcomes cell */}
      <section
        aria-labelledby="areas-heading"
        className="border-y border-border bg-card/60"
      >
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2
            id="areas-heading"
            className="font-heading text-section font-bold text-deep-navy"
          >
            Explore by area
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
                  span={area.slug === "community" ? "wide" : undefined}
                  aspect={area.slug === "international" ? "4/3" : "16/9"}
                  focal={image.focal}
                  focalSm={image.focalSm}
                />
              );
            })}
            {/* Featured charitable outcomes — the bento's fifth cell */}
            <div
              data-span="wide"
              className="flex flex-col justify-between rounded-xl border border-brand-navy/20 bg-deep-navy p-6 text-ivory"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold">
                  Featured outcomes
                </p>
                <h3 className="mt-2 font-editorial text-card-title text-ivory">
                  Verified, dated, published
                </h3>
                <p className="mt-3 font-heading text-page-title font-bold text-ivory">
                  {settings.impact.prefix}
                  {settings.impact.value}
                  {settings.impact.suffix}
                  <span className="ml-2 align-middle text-base font-semibold text-ivory/80">
                    in {settings.impact.year}
                  </span>
                </p>
                <p className="mt-2 text-sm text-ivory/80">
                  {settings.impact.label.charAt(0).toUpperCase() +
                    settings.impact.label.slice(1)}{" "}
                  ({settings.impact.source}).
                </p>
              </div>
              <ul className="mt-4 space-y-1 text-sm text-ivory/80">
                {IMPACT_RECORDS.map((r) => (
                  <li key={r.id}>{r.title}</li>
                ))}
              </ul>
              <p className="mt-4">
                <Link
                  href="/our-work/impact"
                  className="font-medium text-brand-gold underline underline-offset-4 hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                >
                  Our impact in full →
                </Link>
              </p>
            </div>
          </BentoGrid>
        </div>
      </section>

      {/* 3. Selected project stories */}
      <section
        aria-labelledby="stories-heading"
        className="mx-auto max-w-6xl px-4 py-12"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="stories-heading"
            className="font-heading text-section font-bold text-deep-navy"
          >
            Selected stories
          </h2>
          <Link
            href="/our-work/impact"
            className="text-sm font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            Our impact →
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stories.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </section>

      {/* 4. Distinct Country Fayre feature */}
      <section
        aria-labelledby="fayre-heading"
        className="border-y border-border bg-accent/15"
      >
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 lg:grid-cols-2 lg:items-center">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
            <Image
              src="/images/rotary/country-fayre-classic-cars.jpg"
              alt="A smiling man in a bowler hat, waistcoat and cravat poses beside a maroon 1920s Rolls-Royce with chrome grille at an outdoor classic car show"
              fill
              sizes="(max-width: 1024px) 100vw, 46vw"
              style={{ "--focal": "45% 40%" } as CSSProperties}
              className="kcrc-focal object-cover"
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-blue">
              Our flagship fundraiser
            </p>
            <h2
              id="fayre-heading"
              className="mt-2 font-editorial text-section text-deep-navy"
            >
              The Country Fayre
            </h2>
            <p className="kcrc-prose-measure mt-3 text-charcoal">
              Eastern England&apos;s biggest classic car meeting and country
              fayre, held in the grounds of Kimbolton Castle and organised by
              our charitable trust with Bedford Castle Rotary Club. Over 1,000
              classic cars and several thousand visitors in 2026 — and every
              pound of net proceeds stays close to the causes that need it.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/country-fayre">About the Fayre</Link>
              </Button>
              <Button asChild variant="outline">
                <a
                  href={EXTERNAL_LINKS.countryFayre}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Official Fayre site ↗
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Full project directory */}
      <section
        aria-labelledby="directory-heading"
        className="mx-auto max-w-6xl px-4 py-12"
      >
        <h2
          id="directory-heading"
          className="font-heading text-section font-bold text-deep-navy"
        >
          Project directory
        </h2>
        <p className="kcrc-prose-measure mt-3 text-charcoal">
          Every documented project, by area. Detail pages carry dates,
          partners, outcomes and the opportunities to take part.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </section>
    </>
  );
}