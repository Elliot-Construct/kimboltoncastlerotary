import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/sections/page-header";
import { EXTERNAL_LINKS } from "@/lib/content/site";

export const metadata: Metadata = {
  title: "Country Fayre",
  description:
    "The Country Fayre & Classic Car Show in the grounds of Kimbolton Castle, organised by Kimbolton Castle Rotary Club Charitable Trust (Registered Charity No 1202957).",
};

export default function CountryFayrePage() {
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { label: "Country Fayre" },
          ]}
        />
      </div>
      <PageHeader
        title="The Country Fayre"
        lede="Eastern England&apos;s biggest classic car meeting and country fayre, held in the grounds of Kimbolton Castle."
      />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
        <figure className="relative aspect-video overflow-hidden rounded-xl bg-muted">
          <Image src="/images/rotary/country-fayre-classic-cars.jpg" alt="A visitor beside a classic Rolls-Royce at the Kimbolton Country Fayre" fill sizes="(max-width: 48rem) 100vw, 48rem" className="object-cover" />
        </figure>
        <section aria-labelledby="purpose-heading">
          <h2 id="purpose-heading" className="font-heading text-section font-bold text-deep-navy">
            What it is
          </h2>
          <p className="mt-3 text-charcoal">
            The annual Country Fayre &amp; Classic Car Show fills the castle
            grounds with stalls, entertainment, children&apos;s attractions and
            hundreds of classic cars. It is our biggest fundraising day of
            the year, and net proceeds go to local young people&apos;s causes and
            the trust&apos;s projects.
          </p>
        </section>
        <section aria-labelledby="organiser-heading">
          <h2 id="organiser-heading" className="font-heading text-section font-bold text-deep-navy">
            Who organises it
          </h2>
          <p className="mt-3 text-charcoal">
            The annual Country Fayre is organised by Kimbolton Castle Rotary
            Club Charitable Trust (Registered Charity No 1202957). Bedford
            Castle Rotary Club provides volunteers, as do other clubs, and
            organises the raffle. Sporting Bears Motor Club provides the
            classic car element and receives a proportion of net proceeds for
            their children&apos;s charities. Visitor information, tickets and
            booking live on the official Fayre site — we don&apos;t duplicate
            them here.
          </p>
        </section>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <a href={EXTERNAL_LINKS.countryFayre} rel="noopener noreferrer" target="_blank">
              Official Country Fayre site ↗
            </a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/charitable-trust">About the Charitable Trust</Link>
          </Button>
        </div>
      <RelatedLinks
        title="Keep exploring"
        links={[
          { href: "/charitable-trust", label: "Our Charitable Trust" },
          { href: "/news-and-events", label: "News & Events" },
          { href: "/whats-on", label: "What's On calendar" },
        ]}
      />
      </div>
    </>
  );
}