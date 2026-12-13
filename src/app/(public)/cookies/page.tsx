import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/page-header";

export const metadata: Metadata = {
  title: "Cookies",
  description: "Cookie usage on the Kimbolton Castle Rotary Club website.",
};

export default function CookiesPage() {
  return (
    <>
      <PageHeader
        title="Cookies"
        lede="Short version: this site sets no non-essential cookies."
      />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-charcoal">
        <p>
          The website does not use analytics, advertising or tracking
          cookies. Non-essential cookies stay disabled until an approved
          consent mechanism exists (see the privacy notice).
        </p>
        <p>
          Questions? Use the{" "}
          <a href="/contact" className="font-medium text-brand-blue hover:underline">
            contact page
          </a>
          .
        </p>
      </div>
    </>
  );
}