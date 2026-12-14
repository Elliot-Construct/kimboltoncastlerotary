import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import { PageHeader } from "@/components/sections/page-header";
import { EnquiryForm } from "@/components/sections/enquiry-form";
import { submitContact } from "@/lib/forms/actions";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "General enquiries to Kimbolton Castle Rotary Club: form, meeting visits and volunteer questions.",
};

export default function ContactPage() {
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { label: "Contact" },
          ]}
        />
      </div>
      <PageHeader
        title="Contact us"
        lede="Questions, visit requests, or just curiosity — this is the easiest way to reach us."
      />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
        <section aria-labelledby="routes-heading">
          <h2 id="routes-heading" className="font-heading text-section font-bold text-deep-navy">
            Other routes
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-charcoal">
            <li>
              Want to come to a meeting? See{" "}
              <a href="/about/meetings" className="font-medium text-brand-blue hover:underline">
                Meetings and visits
              </a>
              .
            </li>
            <li>
              Community organisation seeking support? Use{" "}
              <a href="/get-involved/request-support" className="font-medium text-brand-blue hover:underline">
                Request support
              </a>
              .
            </li>
          </ul>
        </section>
        <section aria-labelledby="form-heading">
          <h2 id="form-heading" className="font-heading text-section font-bold text-deep-navy">
            Send a message
          </h2>
          <div className="mt-4">
            <EnquiryForm
              action={submitContact}
              submitLabel="Send message"
              notice="We use your details only to reply to this message."
              fields={[
                { name: "name", label: "Your name", type: "text", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "subject", label: "Subject (optional)", type: "text" },
                { name: "message", label: "Message", type: "textarea", required: true },
              ]}
            />
          </div>
        </section>
      <RelatedLinks
        title="More to explore"
        links={[
          { href: "/get-involved", label: "Get involved" },
          { href: "/about/meetings", label: "Meetings and visits" },
        ]}
      />
      </div>
    </>
  );
}