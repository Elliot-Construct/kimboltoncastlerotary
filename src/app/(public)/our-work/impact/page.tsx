import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import { PageHeader } from "@/components/sections/page-header";
import { IMPACT_RECORDS } from "@/lib/content/data";

export const metadata: Metadata = {
  title: "Impact",
  description:
    "Beneficiaries and verified, dated figures from Kimbolton Castle Rotary Club and its Charitable Trust.",
};

export default function ImpactPage() {
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/our-work", label: "Our Work" },
            { label: "Impact" },
          ]}
        />
      </div>
      <PageHeader
        title="Our impact"
        lede="Who we support and what has been verified. We publish dated, source-backed figures only — no invented statistics."
      />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ul className="space-y-6">
          {IMPACT_RECORDS.map((record) => (
            <li key={record.id} className="rounded-xl border border-border bg-card p-5">
              <h2 className="font-heading text-xl font-semibold text-deep-navy">
                {record.title}
              </h2>
              <p className="mt-2 text-sm text-charcoal">{record.description}</p>
              {record.year ? (
                <p className="mt-2 text-xs text-muted-foreground">Year: {record.year}</p>
              ) : null}
              {record.fund ? (
                <p className="mt-1 text-xs text-muted-foreground">Fund: {record.fund}</p>
              ) : null}
              {record.evidence ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  Evidence: {record.evidence}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-muted-foreground">
          Verified amounts and dates are added as trustees and the committee
          approve them; see also{" "}
          <a href="/charitable-trust/reports" className="text-brand-blue hover:underline">
            Trust reports
          </a>
          .
        </p>
      <RelatedLinks
        title="Keep exploring"
        links={[
          { href: "/our-work", label: "All our work" },
          { href: "/charitable-trust/reports", label: "Trust reports" },
        ]}
      />
      </div>
    </>
  );
}