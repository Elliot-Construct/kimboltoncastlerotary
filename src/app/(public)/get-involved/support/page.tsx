import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import Link from "next/link";
import { PageHeader } from "@/components/sections/page-header";
import { EnquiryForm } from "@/components/sections/enquiry-form";
import { submitSupport } from "@/lib/forms/actions";
import { EXTERNAL_LINKS } from "@/lib/content/site";

export const metadata: Metadata = {
  title: "Support Our Work",
  description:
    "Approved routes to support Kimbolton Castle Rotary Club and its Charitable Trust.",
};

export default function SupportPage() {
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/get-involved", label: "Get Involved" },
            { label: "Support our work" },
          ]}
        />
      </div>
      <PageHeader
        title="Support our work"
        lede="The Country Fayre, local causes and international projects — all welcome your support."
      />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
        <section aria-labelledby="routes-heading">
          <h2 id="routes-heading" className="font-heading text-section font-bold text-deep-navy">
            Approved support routes
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-charcoal">
            <li>
              Attend and promote the{" "}
              <Link href="/country-fayre" className="font-medium text-brand-blue hover:underline">
                Country Fayre
              </Link>{" "}
              — our biggest fundraising day.
            </li>
            <li>
              Support trust projects through the{" "}
              <Link href="/charitable-trust" className="font-medium text-brand-blue hover:underline">
                Charitable Trust
              </Link>
              .
            </li>
            <li>
              Donation payment routes will be published here once an
              approved charity payment provider is in place (P1 roadmap).
            </li>
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            Official Fayre information and tickets:{" "}
            <a href={EXTERNAL_LINKS.countryFayre} className="text-brand-blue hover:underline">
              kimboltoncountryfayre.com ↗
            </a>
          </p>
        </section>
        <section aria-labelledby="form-heading">
          <h2 id="form-heading" className="font-heading text-section font-bold text-deep-navy">
            Support enquiry
          </h2>
          <div className="mt-4">
            <EnquiryForm
              action={submitSupport}
              submitLabel="Send enquiry"
              notice="We use your details only to reply to this enquiry."
              fields={[
                { name: "name", label: "Your name", type: "text", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "organisation", label: "Organisation (optional)", type: "text" },
                { name: "message", label: "How would you like to support us?", type: "textarea", required: true },
              ]}
            />
          </div>
        </section>
      <RelatedLinks
        title="Other ways in"
        links={[
          { href: "/get-involved/volunteer", label: "Volunteer" },
          { href: "/get-involved/request-support", label: "Request support" },
          { href: "/country-fayre", label: "The Country Fayre" },
        ]}
      />
      </div>
    </>
  );
}