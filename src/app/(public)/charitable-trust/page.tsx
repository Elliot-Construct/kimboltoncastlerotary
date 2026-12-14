import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import Link from "next/link";
import { PageHeader } from "@/components/sections/page-header";
import { CLUB } from "@/lib/content/site";

export const metadata: Metadata = {
  title: "Our Charitable Trust",
  description:
    "The Kimbolton Castle Rotary Club Charitable Trust: legal identity, remit, governance and reports.",
};

export default function CharitableTrustPage() {
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { label: "Our Charitable Trust" },
          ]}
        />
      </div>
      <PageHeader
        title="Kimbolton Castle Rotary Club Charitable Trust"
        lede={`Registered charity no. ${CLUB.charity.registeredCharityNumber}. The charitable arm of the club.`}
      />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
        <section aria-labelledby="identity-heading">
          <h2 id="identity-heading" className="font-heading text-section font-bold text-deep-navy">
            Legal identity
          </h2>
          <p className="mt-3 text-charcoal">
            The Trust is a separate legal entity from the club, registered
            as charity no. {CLUB.charity.registeredCharityNumber}. It holds
            and distributes funds raised for charitable purposes, above all
            through the annual Country Fayre, which it organises with
            Bedford Castle Rotary Club. Current register details and trustee
            listings are approved for publication via the committee.
          </p>
        </section>
        <section aria-labelledby="remit-heading">
          <h2 id="remit-heading" className="font-heading text-section font-bold text-deep-navy">
            Remit
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-charcoal">
            <li>Local young people&apos;s causes — the Fayre&apos;s main focus.</li>
            <li>Community projects and equipment in Kimbolton and district.</li>
            <li>Grants and partnerships such as Calvert Trust and Sailability.</li>
          </ul>
        </section>
        <section aria-labelledby="governance-heading">
          <h2 id="governance-heading" className="font-heading text-section font-bold text-deep-navy">
            Governance
          </h2>
          <p className="mt-3 text-charcoal">
            Trustees approve legal identity, charitable claims, reports,
            donations and finance. Annual reports and accounts are published
            on the reports page as trustees sign them off.
          </p>
          <p className="mt-4">
            <Link
              href="/charitable-trust/reports"
              className="font-medium text-brand-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            >
              Trust reports →
            </Link>
          </p>
        </section>
      <RelatedLinks
        title="Keep exploring"
        links={[
          { href: "/charitable-trust/reports", label: "Trust reports" },
          { href: "/country-fayre", label: "The Country Fayre" },
          { href: "/our-work/impact", label: "Our impact" },
        ]}
      />
      </div>
    </>
  );
}