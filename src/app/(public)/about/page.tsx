import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { BentoGrid } from "@/components/creative/bento-grid";
import { Timeline, TimelineItem } from "@/components/creative/timeline";
import { PhotoTile, PhotoCredit } from "@/components/sections/photo-tile";
import { PageHeader } from "@/components/sections/page-header";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Who Kimbolton Castle Rotary Club is: our values, history, people and meetings in Kimbolton and District 1070.",
};

/** Editorial milestones from the club's documented record (no invented dates). */
const MILESTONES = [
  {
    period: "2023",
    title: "Charter Night at Grafham Water",
    body: "The club's annual charter dinner is held at Grafham Water Sailing Club — the Rotary year's birthday party, in black tie.",
  },
  {
    period: "2024",
    title: "Charter Night in the Castle",
    body: "The 2024 charter dinner moves to the state rooms of Kimbolton Castle, the club's spiritual home.",
  },
  {
    period: "April 2025",
    title: "District Quiz champions",
    body: "The club team wins the Rotary District 1070 Quiz at Peterborough Milton Golf Club; President Bryony Doughty holds the shield.",
  },
  {
    period: "September 2025",
    title: "New members induced",
    body: "Kimbolton pharmacist Sam Anigilaje is inducted at the club meeting, pictured with President Joy Hartigan.",
  },
  {
    period: "February 2026",
    title: "Wildlife pond by the River Kym",
    body: "Rotarians dig and line a new wildlife pond at the club's nature site off Tilbrook Road — a haven for water-loving creatures and plants.",
  },
  {
    period: "May 2026",
    title: "Alex Tudor Charter Night",
    body: "England cricketer Alex Tudor speaks to 48 Rotarians and guests at the charter night in Kimbolton Castle's ornate hall.",
  },
];

/**
 * About Us landing page per the W6 brief §8.1: a heritage-inspired editorial
 * composition — asymmetric image-and-text introduction, a member feature, a
 * documented club-history timeline, photographic gateways to the club's
 * subpages, and a clear membership invitation. Every tile is a full link.
 */
export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About Kimbolton Castle Rotary Club"
        lede="A Rotary club in the East Midlands, District 1070, serving Kimbolton and the world beyond it."
      />

      {/* 1. Heritage editorial introduction: asymmetric image + constrained text */}
      <section
        aria-labelledby="club-heading"
        className="mx-auto max-w-6xl px-4 py-12 lg:py-16"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          <figure className="lg:col-span-7">
            <div className="kcrc-image relative aspect-[4/3] overflow-hidden">
              <Image
                src="/images/rotary/charter-night-2024.jpg"
                alt="A formally dressed group in black tie stands in a portrait-lined hall holding orange, purple, yellow and red rolled charter scrolls while seated guests watch"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                style={{ "--focal": "50% 42%" } as CSSProperties}
                className="kcrc-focal object-cover"
              />
            </div>
            <PhotoCredit className="mt-2">
              Charter presentation at the club hall. Photo: KCRC archive
            </PhotoCredit>
          </figure>
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-blue">
              The club
            </p>
            <h2
              id="club-heading"
              className="mt-2 font-editorial text-section text-deep-navy"
            >
              Rooted in Kimbolton, serving beyond
            </h2>
            <div className="kcrc-prose-measure mt-4 space-y-4 text-charcoal">
              <p>
                Kimbolton Castle Rotary Club brings together people from the
                village and surrounding countryside who want to serve their
                community. We meet regularly, plan projects together, and run
                fundraising that stays close to home — above all the annual
                Country Fayre, organised through our charitable trust.
              </p>
              <p>
                Many active members live as far afield as Rushden, St Neots,
                Keysoe, Offord, Buckden, Perry, Spaldwick and Grafham village.
                The Rotary dress code is distinctly casual; the welcome is not.
              </p>
            </div>
            <ul className="mt-5 space-y-2 text-sm text-charcoal">
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-brand-gold">◆</span>
                Service above self — in Rotary&apos;s words and in ours.
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-brand-gold">◆</span>
                Local first: Kimbolton&apos;s causes, then the district, then the world.
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-brand-gold">◆</span>
                Verified impact: we publish figures we can stand behind.
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-brand-gold">◆</span>
                Welcome: new members and visitors are part of every project.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 2. Member feature: asymmetric, portrait crop, faces kept in frame */}
      <section
        aria-labelledby="member-heading"
        className="border-y border-border bg-card"
      >
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-5 lg:order-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-blue">
              Member feature
            </p>
            <h2
              id="member-heading"
              className="mt-2 font-editorial text-section text-deep-navy"
            >
              New members, induced with full ceremony
            </h2>
            <div className="kcrc-prose-measure mt-4 space-y-4 text-charcoal">
              <p>
                One of our newest members, Kimbolton pharmacist Sam Anigilaje,
                was inducted into Kimbolton Castle Rotary Club at our meeting
                on 18 September 2025, pictured alongside then club President
                Joy Hartigan.
              </p>
              <p>
                Officers and members keep the club working across projects,
                Fayre helpers and committee duties. Profiles are published
                only with consent.
              </p>
            </div>
            <p className="mt-5">
              <Link
                href="/about/people"
                className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                Meet our people →
              </Link>
            </p>
          </div>
          <figure className="lg:col-span-7 lg:order-1">
            <div className="kcrc-image relative aspect-[4/3] overflow-hidden lg:aspect-[3/2]">
              <Image
                src="/images/rotary/sam-and-joy-18-sept-2025.jpg"
                alt="Two smiling adults pose in a club bar lounge: new member Sam in a grey blazer beside president Joy Hartigan, silver-haired, in front of a backlit bar"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                style={
                  {
                    "--focal": "50% 30%",
                    "--focal-sm": "50% 25%",
                  } as CSSProperties
                }
                className="kcrc-focal object-cover"
              />
            </div>
            <PhotoCredit className="mt-2">
              Sam and Joy, 18 September 2025. Photo: KCRC archive
            </PhotoCredit>
          </figure>
        </div>
      </section>

      {/* 3. Club history timeline (Aceternity Timeline, adapted) */}
      <section
        aria-labelledby="history-heading"
        className="mx-auto max-w-6xl px-4 py-12 lg:py-16"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-blue">
          Club history
        </p>
        <h2
          id="history-heading"
          className="mt-2 font-editorial text-section text-deep-navy"
        >
          The last few years, as documented
        </h2>
        <p className="kcrc-prose-measure mt-3 text-charcoal">
          Milestones from the club&apos;s own record — charter dinners,
          competition wins, inductions and digging. Earlier history is held in
          the club archive; we add to this timeline as records are approved.
        </p>
        <div className="mt-8 max-w-3xl">
          <Timeline>
            {MILESTONES.map((m) => (
              <TimelineItem key={m.period} period={m.period} title={m.title}>
                <p className="text-sm text-charcoal">{m.body}</p>
              </TimelineItem>
            ))}
          </Timeline>
        </div>
      </section>

      {/* 4. Photographic gateways to subpages */}
      <section
        aria-labelledby="about-tiles-heading"
        className="border-t border-border bg-card/60"
      >
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2
            id="about-tiles-heading"
            className="font-heading text-section font-bold text-deep-navy"
          >
            Get to know the club
          </h2>
          <BentoGrid className="mt-6">
            <PhotoTile
              span="wide"
              href="/about/rotary"
              src="/images/rotary/charter-night-2023.jpg"
              alt="Group photo of about seventeen people in black-tie formal wear with ceremonial chains and medals, posing on a grass lawn beside a lake at golden hour"
              title="What is Rotary?"
              where="Kimbolton · District 1070 · GB&I · International"
              why="We are one of around 70 clubs in Rotary in the East Midlands, and part of a global network of neighbours who serve."
              what="Service Above Self in practice: how our club connects to district, national and international Rotary."
              caption="The 2023 Charter Night at Grafham Water Sailing Club"
              credit="KCRC archive"
              focal="50% 45%"
            />
            <PhotoTile
              href="/about/people"
              src="/images/rotary/quiz-team-2025.jpg"
              alt="Five smiling quiz team members stand in a community hall, the central member holding a large wooden shield-style award plaque"
              title="Our people"
              where="Kimbolton"
              why="Officers and members keep the club working; profiles are published only with consent."
              what="Meet the officers and members behind the club's projects."
              caption="District Quiz champions, April 2025"
              credit="KCRC archive"
              aspect="4/3"
              focal="50% 35%"
            />
            <PhotoTile
              href="/about/meetings"
              src="/images/rotary/burns-night-2022.jpg"
              alt="A man in formal dinner dress with yellow waistcoat cuts a haggis with a large knife, whisky bottles and toasts beside him, a man in Highland tartan watching in a community hall"
              title="Meetings and visits"
              where="The Snooty Tavern, Great Staughton / Grafham Water Sailing Club, Perry"
              why="Thursday evenings, two alternating venues; visitors are always welcome."
              what="Schedule, access notes and how to arrange a visit — just turn up after contacting us."
              caption="Burns Night 2022: the Address to a Haggis"
              credit="KCRC archive"
              aspect="4/3"
              focal="50% 30%"
              focalSm="50% 25%"
            />
            <PhotoTile
              span="full"
              href="/country-fayre"
              src="/images/rotary/kimbolton-castle-fayre.webp"
              alt="Kimbolton Castle's yellow-brick portico and balustraded roof rise above a sunny fayre field of white-canopy stalls and crowds, framed by trees"
              title="The Country Fayre"
              where="Kimbolton Castle grounds"
              why="Our biggest fundraising day, organised through the Charitable Trust with Bedford Castle Rotary Club."
              what="Eastern England's biggest classic car meeting and country fayre — tickets on the official Fayre site."
              caption="The Country Fayre beneath Kimbolton Castle"
              credit="KCRC archive"
              aspect="21/9"
              focal="50% 55%"
            />
          </BentoGrid>
        </div>
      </section>

      {/* 5. Reach + membership invitation */}
      <section
        aria-labelledby="reach-heading"
        className="mx-auto max-w-6xl px-4 py-12 lg:py-16"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <h2
              id="reach-heading"
              className="font-heading text-section font-bold text-deep-navy"
            >
              Our reach
            </h2>
            <p className="kcrc-prose-measure mt-3 text-charcoal">
              We are one of around 70 clubs in Rotary in the East Midlands,
              District 1070, and part of Rotary Great Britain &amp; Ireland and
              Rotary International. Locally we work with the Country Fayre,
              Scouts, Guides and Rainbows, Calvert Trust, Grafham Water
              Sailability and End Plastic Soup; internationally through Zambia
              education projects and ShelterBox.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-editorial text-card-title text-deep-navy">
                Come and meet us
              </h3>
              <p className="mt-2 text-sm text-charcoal">
                Thursday evenings, two alternating venues, no cost or
                obligation. Email ahead to check the venue for that week —
                then just come.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button asChild>
                  <Link href="/about/meetings">How to visit</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/get-involved">Get involved</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}