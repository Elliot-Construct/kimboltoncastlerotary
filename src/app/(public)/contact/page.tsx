import Link from "next/link";
import { ArrowRight, CalendarDays, HeartHandshake } from "lucide-react";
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
      <div className="kcrc-container py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12">
          <section aria-labelledby="routes-heading" className="lg:sticky lg:top-28 lg:self-start">
            <h2 id="routes-heading" className="font-editorial text-section font-bold text-deep-navy">Other ways to get in touch</h2>
            <div className="mt-5 grid gap-3">
              <Link href="/about/meetings" className="kcrc-interactive-card flex items-center gap-3 rounded-2xl border bg-card p-4">
                <CalendarDays className="size-6 shrink-0 text-brand-royal" aria-hidden="true" />
                <div className="flex-1"><p className="font-semibold text-deep-navy">Meetings and visits</p><p className="mt-1 text-sm text-charcoal">Come along to a Thursday meeting.</p></div>
                <ArrowRight className="size-4 shrink-0 text-brand-royal" aria-hidden="true" />
              </Link>
              <Link href="/get-involved/request-support" className="kcrc-interactive-card flex items-center gap-3 rounded-2xl border bg-card p-4">
                <HeartHandshake className="size-6 shrink-0 text-brand-royal" aria-hidden="true" />
                <div className="flex-1"><p className="font-semibold text-deep-navy">Request support</p><p className="mt-1 text-sm text-charcoal">For community organisations seeking help.</p></div>
                <ArrowRight className="size-4 shrink-0 text-brand-royal" aria-hidden="true" />
              </Link>
            </div>
          </section>
        <section aria-labelledby="form-heading">
          <h2 id="form-heading" className="font-editorial text-section font-bold text-deep-navy">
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
        </div>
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