import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/page-header";

export const metadata: Metadata = {
  title: "Accessibility",
  description: "Accessibility approach and contact for the Kimbolton Castle Rotary Club website.",
};

export default function AccessibilityPage() {
  return (
    <>
      <PageHeader
        title="Accessibility"
        lede="We aim for WCAG 2.2 AA and test with keyboards, screen readers and reduced motion."
      />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-charcoal">
        <section aria-labelledby="approach-heading">
          <h2 id="approach-heading" className="font-heading text-xl font-semibold text-deep-navy">
            What we do
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>Skip link, landmarks and logical heading order on every page.</li>
            <li>Visible focus styles; keyboard-friendly navigation and menus.</li>
            <li>Accessible error summaries and status messages on forms.</li>
            <li>Motion is decorative only and honours prefers-reduced-motion.</li>
            <li>Colour is never the only signal; contrast is tested.</li>
          </ul>
        </section>
        <section aria-labelledby="feedback-heading">
          <h2 id="feedback-heading" className="font-heading text-xl font-semibold text-deep-navy">
            Tell us if something fails
          </h2>
          <p>
            Automated checks supplement — never replace — manual testing. If
            you hit a barrier, tell us via the{" "}
            <a href="/contact" className="font-medium text-brand-blue hover:underline">
              contact page
            </a>{" "}
            and we&apos;ll fix it and tell you when.
          </p>
        </section>
      </div>
    </>
  );
}