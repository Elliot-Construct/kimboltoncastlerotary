import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/sections/page-header";
import { OPPORTUNITIES } from "@/lib/content/data";

export const metadata: Metadata = {
  title: "Get Involved",
  description:
    "Ways to get involved with Kimbolton Castle Rotary Club: membership, volunteering and supporting our causes.",
};

const PATH_HREFS = {
  membership: "/get-involved/join",
  volunteering: "/get-involved/volunteer",
  support: "/get-involved/support",
} as const;

export default function GetInvolvedPage() {
  return (
    <>
      <PageHeader
        title="Get involved"
        lede="Join us, help out, or support a cause — there's a route for everyone."
      />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-4 sm:grid-cols-3">
          {(["membership", "volunteering", "support"] as const).map((type) => {
            const opportunities = OPPORTUNITIES.filter((o) => o.type === type);
            const title =
              type === "membership"
                ? "Become a member"
                : type === "volunteering"
                  ? "Volunteer"
                  : "Support our work";
            return (
              <div key={type} className="rounded-xl border border-border bg-card p-5">
                <h2 className="font-heading text-xl font-semibold text-deep-navy">
                  {title}
                </h2>
                <ul className="mt-3 space-y-3 text-sm text-charcoal">
                  {opportunities.map((o) => (
                    <li key={o.slug}>{o.summary}</li>
                  ))}
                </ul>
                <Link
                  href={PATH_HREFS[type]}
                  className="mt-4 inline-block font-medium text-brand-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                >
                  {type === "membership"
                    ? "Join or visit →"
                    : type === "volunteering"
                      ? "Volunteer with us →"
                      : "Support routes →"}
                </Link>
              </div>
            );
          })}
        </div>
        <p className="mt-8 text-sm text-charcoal">
          Representing a community organisation that would like support?{" "}
          <Link
            href="/get-involved/request-support"
            className="font-medium text-brand-blue hover:underline"
          >
            Request support from the club or trust →
          </Link>
        </p>
      </div>
    </>
  );
}