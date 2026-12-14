import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import { PageHeader } from "@/components/sections/page-header";
import { EnquiryForm } from "@/components/sections/enquiry-form";
import { submitRequestSupport } from "@/lib/forms/actions";

export const metadata: Metadata = {
  title: "Request Support",
  description:
    "Community organisations can request support from Kimbolton Castle Rotary Club and its Charitable Trust.",
};

export default function RequestSupportPage() {
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/get-involved", label: "Get Involved" },
            { label: "Request support" },
          ]}
        />
      </div>
      <PageHeader
        title="Request support"
        lede="Are you a village hall, school group, sports club or local cause? Tell us what you need."
      />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
        <section aria-labelledby="process-heading">
          <h2 id="process-heading" className="font-heading text-section font-bold text-deep-navy">
            How requests are handled
          </h2>
          <p className="mt-3 text-charcoal">
            Enquiries from community organisations are read by the
            committee. A formal application process is being agreed; until
            then, use this form or the{" "}
            <a href="/contact" className="font-medium text-brand-blue hover:underline">
              contact page
            </a>{" "}
            and we&apos;ll come back to you.
          </p>
        </section>
        <section aria-labelledby="form-heading">
          <h2 id="form-heading" className="font-heading text-section font-bold text-deep-navy">
            Support request
          </h2>
          <div className="mt-4">
            <EnquiryForm
              action={submitRequestSupport}
              submitLabel="Send request"
              notice="We use your details only to reply to this request."
              fields={[
                { name: "name", label: "Your name", type: "text", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "organisation", label: "Organisation", type: "text", required: true },
                { name: "message", label: "What support would you like?", type: "textarea", required: true },
              ]}
            />
          </div>
        </section>
      <RelatedLinks
        title="Other ways in"
        links={[
          { href: "/get-involved/support", label: "Support our work" },
          { href: "/get-involved/volunteer", label: "Volunteer" },
          { href: "/get-involved", label: "All ways to get involved" },
        ]}
      />
      </div>
    </>
  );
}