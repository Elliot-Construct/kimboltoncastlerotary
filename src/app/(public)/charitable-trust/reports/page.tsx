import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import Link from "next/link";
import { PageHeader } from "@/components/sections/page-header";
import { TRUST_REPORTS } from "@/lib/content/data";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Trust Reports",
  description:
    "Annual reports and accounts of the Kimbolton Castle Rotary Club Charitable Trust.",
};

export default function ReportsPage() {
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/charitable-trust", label: "Our Charitable Trust" },
            { label: "Trust reports" },
          ]}
        />
      </div>
      <PageHeader
        title="Trust reports"
        lede="Annual reports and accounts, published when trustees approve them."
      />
      <div className="mx-auto max-w-3xl px-4 py-12">
        {TRUST_REPORTS.length > 0 ? (
          <ul className="divide-y divide-border">
            {TRUST_REPORTS.map((report) => (
              <li key={report.year} className="py-5">
                <h2 className="font-heading text-xl font-semibold text-deep-navy">
                  {report.year}: {report.title}
                </h2>
                <p className="mt-1 text-sm text-charcoal">{report.summary}</p>
                {report.href ? (
                  <Link
                    href={report.href}
                    className="mt-2 inline-block text-sm font-medium text-brand-blue hover:underline"
                  >
                    Read the report →
                  </Link>
                ) : (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Document pending trustee approval.
                  </p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-charcoal">
            No reports published yet. They appear here as trustees approve
            them — see also <Link href="/charitable-trust" className="text-brand-blue hover:underline">the Trust page</Link>.
          </p>
        )}
        <p className="mt-8 text-xs text-muted-foreground">
          Last checked: {formatDate("2026-12-13")}. Reports are accessible
          documents or HTML equivalents per the club&apos;s accessibility policy.
        </p>
      <RelatedLinks
        title="Keep exploring"
        links={[
          { href: "/charitable-trust", label: "About the Trust" },
          { href: "/our-work/impact", label: "Our impact" },
        ]}
      />
      </div>
    </>
  );
}