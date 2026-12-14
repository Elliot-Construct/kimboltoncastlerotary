import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import Link from "next/link";
import { PageHeader } from "@/components/sections/page-header";
import { CLUB, EXTERNAL_LINKS } from "@/lib/content/site";
import { TRUST_REPORTS } from "@/lib/content/data";

export const metadata: Metadata = {
  title: "Our Charitable Trust",
  description:
    "The Kimbolton Castle Rotary Club Charitable Trust: legal identity, remit, governance and reports.",
};

/** Governance facts panel: verifiable identity details only. */
const FACTS: { label: string; value: string }[] = [
  { label: "Registered charity", value: `No. ${CLUB.charity.registeredCharityNumber}` },
  { label: "Legal identity", value: "Separate from the club; holds and distributes funds raised for charitable purposes" },
  { label: "Principal activity", value: "The annual Country Fayre, organised with Bedford Castle Rotary Club" },
  { label: "Reporting", value: "Annual report and accounts, published as trustees sign them off" },
];

/**
 * Charitable Trust per the W6 brief §8.5: a restrained, credible editorial
 * layout. No bento, no animation — verified identity, remit, governance and
 * reporting periods, presented like a charity's own published account.
 */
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

      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Main editorial column */}
          <div className="lg:col-span-8">
            <section aria-labelledby="identity-heading">
              <h2
                id="identity-heading"
                className="font-editorial text-section text-deep-navy"
              >
                Legal identity
              </h2>
              <div className="kcrc-prose-measure mt-4 space-y-4 text-charcoal">
                <p>
                  The Trust is a separate legal entity from the club,
                  registered as charity no. {CLUB.charity.registeredCharityNumber}.
                  It holds and distributes funds raised for charitable
                  purposes, above all through the annual Country Fayre, which
                  it organises with Bedford Castle Rotary Club.
                </p>
                <p>
                  Current register details and trustee listings are approved
                  for publication via the committee; this page is updated when
                  they are.
                </p>
              </div>
            </section>

            <section aria-labelledby="remit-heading" className="mt-10">
              <h2
                id="remit-heading"
                className="font-editorial text-section text-deep-navy"
              >
                Remit
              </h2>
              <ul className="kcrc-prose-measure mt-4 space-y-3 text-charcoal">
                <li className="flex gap-3">
                  <span aria-hidden="true" className="mt-1 text-brand-gold">◆</span>
                  <span>
                    Local young people&apos;s causes — the Fayre&apos;s main
                    focus.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span aria-hidden="true" className="mt-1 text-brand-gold">◆</span>
                  <span>
                    Community projects and equipment in Kimbolton and district.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span aria-hidden="true" className="mt-1 text-brand-gold">◆</span>
                  <span>
                    Grants and partnerships such as Calvert Trust and
                    Sailability.
                  </span>
                </li>
              </ul>
            </section>

            <section aria-labelledby="governance-heading" className="mt-10">
              <h2
                id="governance-heading"
                className="font-editorial text-section text-deep-navy"
              >
                Governance
              </h2>
              <div className="kcrc-prose-measure mt-4 space-y-4 text-charcoal">
                <p>
                  Trustees approve legal identity, charitable claims, reports,
                  donations and finance. Annual reports and accounts are
                  published on the reports page as trustees sign them off.
                </p>
                <p>
                  {CLUB.charity.note}
                </p>
              </div>
            </section>

            <section aria-labelledby="reports-heading" className="mt-10">
              <h2
                id="reports-heading"
                className="font-editorial text-section text-deep-navy"
              >
                Reports and accounts
              </h2>
              <ul className="mt-4 divide-y divide-border border-y border-border">
                {TRUST_REPORTS.map((report) => (
                  <li
                    key={report.year}
                    className="flex flex-wrap items-baseline justify-between gap-2 py-4"
                  >
                    <div>
                      <p className="font-medium text-deep-navy">
                        {report.year} — {report.title}
                      </p>
                      <p className="mt-1 max-w-prose text-sm text-charcoal">
                        {report.summary}
                      </p>
                    </div>
                    <Link
                      href="/charitable-trust/reports"
                      className="text-sm font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                    >
                      Reports page →
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Side panel: at-a-glance facts */}
          <aside className="lg:col-span-4" aria-labelledby="facts-heading">
            <div className="rounded-xl border border-border bg-card p-6">
              <h2
                id="facts-heading"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-blue"
              >
                At a glance
              </h2>
              <dl className="mt-4 space-y-4">
                {FACTS.map((fact) => (
                  <div key={fact.label}>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {fact.label}
                    </dt>
                    <dd className="mt-0.5 text-sm text-charcoal">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 flex flex-col gap-2 border-t border-border pt-4 text-sm">
                <Link
                  href="/charitable-trust/reports"
                  className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                >
                  Trust reports →
                </Link>
                <a
                  href={EXTERNAL_LINKS.countryFayre}
                  rel="noopener noreferrer"
                  target="_blank"
                  className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                >
                  The Country Fayre ↗
                </a>
                <Link
                  href="/our-work/impact"
                  className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                >
                  Where the money goes →
                </Link>
              </div>
            </div>
          </aside>
        </div>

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