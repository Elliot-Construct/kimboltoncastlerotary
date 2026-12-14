import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BentoGrid } from "@/components/creative/bento-grid";
import { PhotoTile } from "@/components/sections/photo-tile";
import { PageHeader } from "@/components/sections/page-header";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Who Kimbolton Castle Rotary Club is: our values, history, people and meetings in Kimbolton and District 1070.",
};

/**
 * About Us landing page per the W5 brief §9.1: a photographic discovery
 * page — bento grid of focus tiles, each answering where / why / what — over
 * authentic club photography. Every tile is a full link (keyboard + touch),
 * with no hover-only content.
 */
export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About Kimbolton Castle Rotary Club"
        lede="A Rotary club in the East Midlands, District 1070, serving Kimbolton and the world beyond it."
      />

      <div className="mx-auto max-w-6xl px-4 py-12">
        <section aria-labelledby="club-heading">
          <h2
            id="club-heading"
            className="font-heading text-section font-bold text-deep-navy"
          >
            The club
          </h2>
          <p className="mt-3 max-w-prose text-charcoal">
            Kimbolton Castle Rotary Club brings together people from the
            village and surrounding countryside who want to serve their
            community. We meet regularly, plan projects together, and run
            fundraising that stays close to home — above all the annual
            Country Fayre, organised through our charitable trust.
          </p>
        </section>

        <section
          aria-labelledby="about-tiles-heading"
          className="mt-10"
        >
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
            />
            <PhotoTile
              href="/about/people"
              src="/images/rotary/sam-and-joy-18-sept-2025.jpg"
              alt="Two smiling adults pose in a club bar lounge: new member Sam in a grey blazer beside president Joy Hartigan, silver-haired, in front of a backlit bar"
              title="Our people"
              where="Kimbolton"
              why="Officers and members keep the club working; profiles are published only with consent."
              what="Meet the officers and members behind the club's projects."
              caption="Sam and Joy, 18 September 2025"
              credit="KCRC archive"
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
            />
            <PhotoTile
              span="wide"
              href="/country-fayre"
              src="/images/rotary/kimbolton-castle-fayre.webp"
              alt="Kimbolton Castle's yellow-brick portico and balustraded roof rise above a sunny fayre field of white-canopy stalls and crowds, framed by trees"
              title="The Country Fayre"
              where="Kimbolton Castle grounds"
              why="Our biggest fundraising day, organised through the Charitable Trust with Bedford Castle Rotary Club."
              what="Eastern England's biggest classic car meeting and country fayre — tickets on the official Fayre site."
              caption="The Country Fayre beneath Kimbolton Castle"
              credit="KCRC archive"
            />
          </BentoGrid>
        </section>

        <section aria-labelledby="values-heading" className="mt-12">
          <h2
            id="values-heading"
            className="font-heading text-section font-bold text-deep-navy"
          >
            What we value
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-charcoal">
            <li>Service above self — in Rotary&apos;s words and in ours.</li>
            <li>
              Local first: Kimbolton&apos;s causes, then the district, then the
              world.
            </li>
            <li>Verified impact: we publish figures we can stand behind.</li>
            <li>
              Welcome: new members and visitors are part of every project.
            </li>
          </ul>
        </section>

        <section aria-labelledby="reach-heading" className="mt-12">
          <h2
            id="reach-heading"
            className="font-heading text-section font-bold text-deep-navy"
          >
            Our reach
          </h2>
          <p className="mt-3 max-w-prose text-charcoal">
            We are one of around 70 clubs in Rotary in the East Midlands,
            District 1070, and part of Rotary Great Britain &amp; Ireland and
            Rotary International. Locally we work with the Country Fayre,
            Scouts, Guides and Rainbows, Calvert Trust, Grafham Water
            Sailability and End Plastic Soup; internationally through Zambia
            education projects and ShelterBox.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/get-involved">Get involved</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/our-work">See our work</Link>
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}