import type { Metadata } from "next";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/sections/page-header";
import { PhotoTile } from "@/components/sections/photo-tile";
import { BentoGrid } from "@/components/creative/bento-grid";
import { getPeople, getPublishedProjects } from "@/lib/content/access";
import { PROJECTS } from "@/lib/content/data";

// CMS-backed content: no static prerender; revalidate per request.
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Get Involved",
  description:
    "Ways to get involved with Kimbolton Castle Rotary Club: membership, volunteering and supporting our causes.",
};

/**
 * Get Involved landing page per the W6 brief §8.4: a warm, people-focused
 * composition with a clear hierarchy — visiting a meeting first, then
 * joining, volunteering, supporting and requesting support. Authentic
 * photography throughout; every route is a full link.
 */
export default async function GetInvolvedPage() {
  await connection();
  const [people, projects] = await Promise.all([
    getPeople(),
    getPublishedProjects(),
  ]);
  const president = people.find((p) => p.role === "President");
  // W5E §12: CMS projects are authoritative; the static registry is the
  // fallback so the documented-project count is never zero.
  const cmsSlugs = new Set(projects.map((p) => p.slug));
  const documentedCount =
    projects.length + PROJECTS.filter((p) => !cmsSlugs.has(p.slug)).length;

  return (
    <>
      <PageHeader
        title="Get involved"
        lede="Join us, help out, or support a cause — there's a route for everyone."
      />

      {/* 1. Warm people-focused introduction */}
      <section
        aria-labelledby="welcome-heading"
        className="mx-auto max-w-6xl px-4 py-12 lg:py-16"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-blue">
              You&apos;re welcome here
            </p>
            <h2
              id="welcome-heading"
              className="mt-2 font-editorial text-section text-deep-navy"
            >
              Start with a cup of tea
            </h2>
            <div className="kcrc-prose-measure mt-4 space-y-4 text-charcoal">
              <p>
                No suit, no schedule, no obligation. Come along to a Thursday
                evening meeting, see what we&apos;re about, and ask us
                anything. Then, whenever you like, pick a route in: become a
                member, volunteer on a project, support our causes, or ask us
                to support yours.
              </p>
              <p>
                Participation here is genuinely achievable — a couple of hours
                a month, or a single dig, a fayre shift or a donation. Every
                one of them counts.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/about/meetings">Come and meet us</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/contact">Ask us anything</Link>
              </Button>
            </div>
          </div>
          <figure className="lg:col-span-7">
            <div className="kcrc-image relative aspect-[21/9] overflow-hidden">
              <Image
                src="/images/rotary/charter-2025-group.jpg"
                alt="Fifteen people in tuxedos, bow ties and ceremonial medals pose on a paved patio before a modern brick building; a woman centre wears a large gold-and-blue ribbon medal"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                style={{ "--focal": "50% 40%" } as CSSProperties}
                className="kcrc-focal object-cover"
              />
            </div>
            <figcaption className="mt-2 text-xs text-muted-foreground">
              The 2025 charter gathering. Photo: KCRC archive
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 2. Route hierarchy: visit first, then join / volunteer / support / request */}
      <section
        aria-labelledby="routes-heading"
        className="border-y border-border bg-card/60"
      >
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2
            id="routes-heading"
            className="font-heading text-section font-bold text-deep-navy"
          >
            Five ways in
          </h2>
          <BentoGrid className="mt-6">
            {/* Primary route: visit a meeting */}
            <PhotoTile
              span="wide"
              href="/about/meetings"
              src="/images/rotary/burns-night-2022.jpg"
              alt="A man in formal dinner dress with yellow waistcoat cuts a haggis with a large knife, whisky bottles and toasts beside him, a man in Highland tartan watching in a community hall"
              title="1 · Visit a meeting"
              where="Thursday evenings · Snooty Tavern or Grafham Water"
              why="The easiest first step: tea, conversation and a look around. No cost, no obligation."
              what="Venues, access notes and how to arrange a visit."
              caption="Burns Night 2022: the Address to a Haggis"
              credit="KCRC archive"
              aspect="16/9"
              focal="50% 30%"
              focalSm="50% 25%"
            />
            <PhotoTile
              href="/get-involved/join"
              src="/images/rotary/quiz-team-2025.jpg"
              alt="Five smiling quiz team members stand in a community hall, the central member holding a large wooden shield-style award plaque"
              title="2 · Become a member"
              where="Kimbolton"
              why="Bring a couple of hours and a willingness to help — the rest is optional."
              what="Membership FAQ, costs and how to join."
              caption="District Quiz champions, April 2025"
              credit="KCRC archive"
              aspect="4/3"
              focal="50% 35%"
            />
            <PhotoTile
              href="/get-involved/volunteer"
              src="/images/rotary/pond-pic-2.jpg"
              alt="Seven people in winter clothing stand with spades around a newly lined pond; black liner fills the foreground with shallow water collected in its centre"
              title="3 · Volunteer"
              where="Kimbolton and around Grafham Water"
              why="Pond digs, bulb planting, Fayre helpers and clean-up crews — no membership needed."
              what="Current opportunities and how to enquire."
              caption="The lined pond basin after the dig"
              credit="KCRC archive"
              aspect="4/3"
              focal="50% 45%"
            />
            <PhotoTile
              span="wide"
              href="/get-involved/support"
              src="/images/rotary/elaine-shelter-box.jpg"
              alt="Elaine in sunglasses and a dark wrap sits inside a grey ShelterBox tent at an outdoor Rotary event, a Rotary-branded bucket beside the entrance"
              title="4 · Support our work"
              where="The Country Fayre, local causes, international projects"
              why="Every pound of net proceeds stays close to the causes that need it."
              what="Approved routes to support the club and its Charitable Trust."
              caption="Elaine trying the comforts inside a ShelterBox"
              credit="KCRC archive"
              aspect="16/9"
              focal="50% 40%"
            />
            {/* Request support: portrait photograph, reframed to the climber,
                not the trousers (W6 brief §7.3). */}
            <PhotoTile
              span="wide"
              href="/get-involved/request-support"
              src="/images/rotary/calvert-josh-climbing.jpg"
              alt="Josh in a white helmet and harness climbs a textured indoor wall with coloured holds, top-rope rigging visible"
              title="5 · Request support"
              where="Kimbolton, District 1070 and beyond"
              why="Village halls, school groups, sports clubs and local causes: tell us what you need."
              what="A short form that reaches the committee directly."
              caption="Josh at the Calvert Trust climbing wall"
              credit="KCRC archive"
              aspect="21/9"
              focal="50% 8%"
              focalSm="50% 6%"
            />
          </BentoGrid>
        </div>
      </section>

      {/* 3. Who you'll meet */}
      <section
        aria-labelledby="who-heading"
        className="mx-auto max-w-6xl px-4 py-12"
      >
        <h2
          id="who-heading"
          className="font-heading text-section font-bold text-deep-navy"
        >
          Who you&apos;ll meet
        </h2>
        <p className="kcrc-prose-measure mt-3 text-charcoal">
          The club is led by volunteer officers
          {president ? ` including the ${president.role}` : ""}, and its work
          spans {documentedCount} documented projects across community, youth,
          environment and international service. Officer names and member
          profiles are confirmed by the committee before publication.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/about/people"
            className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            Meet our people →
          </Link>
          <Link
            href="/contact"
            className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            Contact the club →
          </Link>
        </div>
      </section>
    </>
  );
}