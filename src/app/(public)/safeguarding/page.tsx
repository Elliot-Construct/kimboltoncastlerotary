import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/page-header";

export const metadata: Metadata = {
  title: "Safeguarding",
  description: "Safeguarding approach for work involving children and young people.",
};

export default function SafeguardingPage() {
  return (
    <>
      <PageHeader
        title="Safeguarding"
        lede="How we protect children and young people in club and trust activities."
      />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-charcoal">
        <section aria-labelledby="practice-heading">
          <h2 id="practice-heading" className="font-heading text-xl font-semibold text-deep-navy">
            Our practice
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              Children&apos;s photographs follow the safeguarding policy: no
              unnecessary identifying detail is published.
            </li>
            <li>
              Youth activities (RYLA, competitions, young people&apos;s causes)
              are run with approved adults and consented participation.
            </li>
            <li>
              The designated safeguarding lead approves youth materials and
              handles concerns.
            </li>
          </ul>
        </section>
        <section aria-labelledby="concerns-heading">
          <h2 id="concerns-heading" className="font-heading text-xl font-semibold text-deep-navy">
            Concerns
          </h2>
          <p>
            Raise a concern via the{" "}
            <a href="/contact" className="font-medium text-brand-blue hover:underline">
              contact page
            </a>
            ; it reaches the designated lead. The full policy document is
            published here when approved by the committee.
          </p>
        </section>
      </div>
    </>
  );
}