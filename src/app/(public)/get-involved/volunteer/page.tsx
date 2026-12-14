import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import { PageHeader } from "@/components/sections/page-header";
import { EnquiryForm } from "@/components/sections/enquiry-form";
import { submitVolunteer } from "@/lib/forms/actions";
import { OPPORTUNITIES } from "@/lib/content/data";

export const metadata: Metadata = {
  title: "Volunteer",
  description:
    "Public volunteering opportunities with Kimbolton Castle Rotary Club and how to enquire.",
};

export default function VolunteerPage() {
  const opportunities = OPPORTUNITIES.filter((o) => o.type === "volunteering");
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/get-involved", label: "Get Involved" },
            { label: "Volunteer" },
          ]}
        />
      </div>
      <PageHeader
        title="Volunteer with us"
        lede="You don't need to be a Rotarian to help — pond digs, bulb planting, Fayre helpers and clean-up crews all welcome."
      />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
        <section aria-labelledby="ops-heading">
          <h2 id="ops-heading" className="font-heading text-section font-bold text-deep-navy">
            Current opportunities
          </h2>
          <ul className="mt-4 space-y-3">
            {opportunities.map((o) => (
              <li key={o.slug} className="rounded-lg border border-border bg-card p-4">
                <p className="font-medium text-deep-navy">{o.title}</p>
                <p className="mt-1 text-sm text-charcoal">{o.summary}</p>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="form-heading">
          <h2 id="form-heading" className="font-heading text-section font-bold text-deep-navy">
            Volunteering enquiry
          </h2>
          <div className="mt-4">
            <EnquiryForm
              action={submitVolunteer}
              submitLabel="Send enquiry"
              notice="We use your details only to reply to this enquiry."
              fields={[
                { name: "name", label: "Your name", type: "text", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "phone", label: "Phone (optional)", type: "tel" },
                {
                  name: "interests",
                  label: "What would you like to help with? (optional)",
                  type: "text",
                  hint: "e.g. pond maintenance, Fayre stewarding, End Plastic Soup.",
                },
                { name: "message", label: "Message", type: "textarea", required: true },
              ]}
            />
          </div>
        </section>
      <RelatedLinks
        title="Other ways in"
        links={[
          { href: "/get-involved/join", label: "Join or visit" },
          { href: "/get-involved/support", label: "Support our work" },
          { href: "/get-involved", label: "All ways to get involved" },
        ]}
      />
      </div>
    </>
  );
}