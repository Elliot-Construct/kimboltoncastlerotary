import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/sections/page-header";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Who Kimbolton Castle Rotary Club is: our values, history and reach in Kimbolton and District 1070.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About Kimbolton Castle Rotary Club"
        lede="A Rotary club in the East Midlands, District 1070, serving Kimbolton and the world beyond it."
      />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
        <section aria-labelledby="club-heading">
          <h2 id="club-heading" className="font-heading text-2xl font-bold text-deep-navy">
            The club
          </h2>
          <p className="mt-3 text-charcoal">
            Kimbolton Castle Rotary Club brings together people from the
            village and surrounding countryside who want to serve their
            community. We meet regularly, plan projects together, and run
            fundraising that stays close to home — above all the annual
            Country Fayre, organised through our charitable trust.
          </p>
        </section>
        <section aria-labelledby="values-heading">
          <h2 id="values-heading" className="font-heading text-2xl font-bold text-deep-navy">
            What we value
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-charcoal">
            <li>Service above self — in Rotary&apos;s words and in ours.</li>
            <li>Local first: Kimbolton&apos;s causes, then the district, then the world.</li>
            <li>Verified impact: we publish figures we can stand behind.</li>
            <li>Welcome: new members and visitors are part of every project.</li>
          </ul>
        </section>
        <section aria-labelledby="reach-heading">
          <h2 id="reach-heading" className="font-heading text-2xl font-bold text-deep-navy">
            Our reach
          </h2>
          <p className="mt-3 text-charcoal">
            We are one of around 70 clubs in Rotary in the East Midlands,
            District 1070, and part of Rotary Great Britain &amp; Ireland and
            Rotary International. Locally we work with the Country Fayre,
            Scouts, Guides and Rainbows, Calvert Trust, Grafham Water
            Sailability and End Plastic Soup; internationally through Zambia
            education projects and ShelterBox.
          </p>
        </section>
        <nav aria-label="About subpages" className="grid gap-3 sm:grid-cols-3">
          <Link href="/about/rotary" className="rounded-lg border border-border bg-card p-4 text-sm font-medium text-brand-navy hover:border-brand-blue">
            What is Rotary? →
          </Link>
          <Link href="/about/people" className="rounded-lg border border-border bg-card p-4 text-sm font-medium text-brand-navy hover:border-brand-blue">
            Our people →
          </Link>
          <Link href="/about/meetings" className="rounded-lg border border-border bg-card p-4 text-sm font-medium text-brand-navy hover:border-brand-blue">
            Meetings and visits →
          </Link>
        </nav>
      </div>
    </>
  );
}