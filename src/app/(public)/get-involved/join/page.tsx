import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import { PageHeader } from "@/components/sections/page-header";
import { EnquiryForm } from "@/components/sections/enquiry-form";
import { submitJoin } from "@/lib/forms/actions";

export const metadata: Metadata = {
  title: "Join or Visit",
  description:
    "Interested in Rotary? Visit a meeting, ask a question, or start your membership journey with Kimbolton Castle Rotary Club.",
};

export default function JoinPage() {
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/get-involved", label: "Get Involved" },
            { label: "Join or visit" },
          ]}
        />
      </div>
      <PageHeader
        title="Join or visit"
        lede="No pressure, no suit required. Come to a meeting, ask us anything, or tell us you&apos;d like to join."
      />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
        <section aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="font-heading text-section font-bold text-deep-navy">
            Membership questions, answered
          </h2>
          <dl className="mt-4 space-y-4">
            <div>
              <dt className="font-medium text-deep-navy">Do I have to attend every meeting?</dt>
              <dd className="text-sm text-charcoal">
                No. Members come as often as suits them; most of us go
                regularly because it&apos;s the heart of club life.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-deep-navy">What does it cost?</dt>
              <dd className="text-sm text-charcoal">
                Rotary membership involves modest subscriptions; the exact
                figures are agreed with you personally before you join.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-deep-navy">Can I try before joining?</dt>
              <dd className="text-sm text-charcoal">
                Yes — visit a meeting first. Use the form to tell us when
                you&apos;d like to come.
              </dd>
            </div>
          </dl>
        </section>
        <section aria-labelledby="form-heading">
          <h2 id="form-heading" className="font-heading text-section font-bold text-deep-navy">
            Visitor or membership enquiry
          </h2>
          <div className="mt-4">
            <EnquiryForm
              action={submitJoin}
              submitLabel="Send enquiry"
              notice="We use your details only to reply to this enquiry."
              fields={[
                { name: "name", label: "Your name", type: "text", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "phone", label: "Phone (optional)", type: "tel" },
                {
                  name: "interest",
                  label: "I'd like to…",
                  type: "select",
                  options: [
                    { value: "visit", label: "Visit a meeting" },
                    { value: "join", label: "Join the club" },
                    { value: "more-info", label: "Get more information" },
                  ],
                },
                { name: "message", label: "Message (optional)", type: "textarea" },
              ]}
            />
          </div>
        </section>
      <RelatedLinks
        title="Other ways in"
        links={[
          { href: "/get-involved/volunteer", label: "Volunteer" },
          { href: "/get-involved/support", label: "Support our work" },
          { href: "/get-involved", label: "All ways to get involved" },
        ]}
      />
      </div>
    </>
  );
}