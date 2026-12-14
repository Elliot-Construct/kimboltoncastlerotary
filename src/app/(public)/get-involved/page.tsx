import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { PageHeader } from "@/components/sections/page-header";
import { PhotoTile } from "@/components/sections/photo-tile";
import { BentoGrid } from "@/components/creative/bento-grid";
import { getPeople, getPublishedProjects } from "@/lib/content/access";

// CMS-backed content: no static prerender; revalidate per request.
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Get Involved",
  description:
    "Ways to get involved with Kimbolton Castle Rotary Club: membership, volunteering and supporting our causes.",
};

/**
 * Get Involved landing page per the W5 brief §9.4: a photographic discovery
 * page — join, volunteer, support and request-support tiles over authentic
 * club photography, each answering where / why / what. Tiles are links; no
 * hover-only discovery.
 */
export default async function GetInvolvedPage() {
  await connection();
  const [people, projects] = await Promise.all([
    getPeople(),
    getPublishedProjects(),
  ]);
  const president = people.find((p) => p.role === "President");

  return (
    <>
      <PageHeader
        title="Get involved"
        lede="Join us, help out, or support a cause — there's a route for everyone."
      />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <section aria-labelledby="routes-heading">
          <h2
            id="routes-heading"
            className="font-heading text-section font-bold text-deep-navy"
          >
            Four ways in
          </h2>
          <BentoGrid className="mt-6">
            <PhotoTile
              span="wide"
              href="/get-involved/join"
              src="/images/rotary/charter-2025-group.jpg"
              alt="Fifteen people in tuxedos, bow ties and ceremonial medals pose on a paved patio before a modern brick building; a woman centre wears a large gold-and-blue ribbon medal"
              title="Become a member"
              where="Thursday evenings, Kimbolton"
              why="No suit or schedule required — bring a couple of hours and a willingness to help."
              what="Visit a meeting, ask us anything, or start your membership journey."
              caption="The 2025 charter gathering"
              credit="KCRC archive"
            />
            <PhotoTile
              href="/get-involved/volunteer"
              src="/images/rotary/pond-pic-2.jpg"
              alt="Seven people in winter clothing stand with spades around a newly lined pond; black liner fills the foreground with shallow water collected in its centre"
              title="Volunteer"
              where="Kimbolton and around Grafham Water"
              why="Pond digs, bulb planting, Fayre helpers and clean-up crews all welcome — no Rotary membership needed."
              what="See current volunteering opportunities and how to enquire."
              caption="The lined pond basin after the dig"
              credit="KCRC archive"
            />
            <PhotoTile
              href="/get-involved/support"
              src="/images/rotary/elaine-shelter-box.jpg"
              alt="Elaine in sunglasses and a dark wrap sits inside a grey ShelterBox tent at an outdoor Rotary event, a Rotary-branded bucket beside the entrance"
              title="Support our work"
              where="The Country Fayre, local causes, international projects"
              why="Every pound of net proceeds stays close to the causes that need it."
              what="Approved routes to support the club and its Charitable Trust."
              caption="Elaine trying the comforts inside a ShelterBox"
              credit="KCRC archive"
            />
            <PhotoTile
              span="wide"
              href="/get-involved/request-support"
              src="/images/rotary/calvert-josh-climbing.jpg"
              alt="Josh in a white helmet and harness climbs a textured indoor wall with coloured holds, top-rope rigging visible"
              title="Request support"
              where="Kimbolton, District 1070 and beyond"
              why="Village halls, school groups, sports clubs and local causes: tell us what you need."
              what="A short form that reaches the committee directly."
              caption="Josh at the Calvert Trust climbing wall"
              credit="KCRC archive"
            />
          </BentoGrid>
        </section>

        <section aria-labelledby="who-heading" className="mt-12">
          <h2
            id="who-heading"
            className="font-heading text-section font-bold text-deep-navy"
          >
            Who you&apos;ll meet
          </h2>
          <p className="mt-3 max-w-prose text-charcoal">
            The club is led by volunteer officers
            {president ? ` including the ${president.role}` : ""}, and its
            work spans {projects.length} documented projects across community,
            youth, environment and international service. Officer names and
            member profiles are confirmed by the committee before publication.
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
      </div>
    </>
  );
}