import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/page-header";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How Kimbolton Castle Rotary Club handles personal data.",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        title="Privacy notice"
        lede="What we collect, why, and what you can ask us to do."
      />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-charcoal">
        <section aria-labelledby="collect-heading">
          <h2 id="collect-heading" className="font-heading text-xl font-semibold text-deep-navy">
            What we collect
          </h2>
          <p>
            Enquiry forms collect your name, email, and whatever you write to
            us. Nothing else is required, and no analytics or tracking
            cookies are set on this site.
          </p>
        </section>
        <section aria-labelledby="use-heading">
          <h2 id="use-heading" className="font-heading text-xl font-semibold text-deep-navy">
            How we use it
          </h2>
          <p>
            Only to reply to your enquiry. Enquiry contents are not sold,
            shared with advertisers, or used for newsletters — there is no
            automatic newsletter opt-in.
          </p>
        </section>
        <section aria-labelledby="rights-heading">
          <h2 id="rights-heading" className="font-heading text-xl font-semibold text-deep-navy">
            Your rights
          </h2>
          <p>
            You can ask what we hold, correct it, or ask for deletion. The
            club&apos;s designated privacy lead handles requests — reach us via
            the <a href="/contact" className="font-medium text-brand-blue hover:underline">contact page</a>.
            Retention and processor arrangements are documented before
            launch; this notice is updated when they are approved.
          </p>
        </section>
      </div>
    </>
  );
}