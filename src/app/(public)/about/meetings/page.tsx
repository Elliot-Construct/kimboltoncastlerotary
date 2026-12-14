import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/sections/page-header";
import { EVENTS } from "@/lib/content/data";

export const metadata: Metadata = {
  title: "Meetings",
  description:
    "When and where Kimbolton Castle Rotary Club meets, access information, and how to arrange a visit.",
};

export default function MeetingsPage() {
  const meeting = EVENTS.find((e) => e.category === "meeting");
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/about", label: "About Us" },
            { label: "Meetings and visits" },
          ]}
        />
      </div>
      <PageHeader
        title="Meetings and visits"
        lede="Come and see what the club is about. Visitors are always welcome."
      />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
        <section aria-labelledby="schedule-heading">
          <h2 id="schedule-heading" className="font-heading text-section font-bold text-deep-navy">
            Schedule and venue
          </h2>
          <p className="mt-3 text-charcoal">
            The club meets on Thursday evenings at two alternative venues:
            The Snooty Tavern in Great Staughton and Grafham Water Sailing
            Club in Perry. The next meeting is listed on the{" "}
            <Link href="/whats-on" className="font-medium text-brand-blue hover:underline">
              What&apos;s On calendar
            </Link>{" "}
            with access notes.
          </p>
          {meeting ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Next listed meeting: {meeting.venue}.
            </p>
          ) : null}
        </section>
        <section aria-labelledby="visit-heading">
          <h2 id="visit-heading" className="font-heading text-section font-bold text-deep-navy">
            Arranging a visit
          </h2>
          <p className="mt-3 text-charcoal">
            Please contact the club beforehand so someone can meet you and
            confirm the venue for that week — the club meets at two
            alternating venues. Access details for the venue are published
            with each meeting listing.
          </p>
          <div className="mt-5">
            <Button asChild>
              <Link href="/contact">Arrange a visit</Link>
            </Button>
          </div>
        </section>
      <RelatedLinks
        title="Keep exploring"
        links={[
          { href: "/whats-on", label: "What's On calendar" },
          { href: "/get-involved/join", label: "Join or visit" },
          { href: "/about", label: "About the club" },
        ]}
      />
      </div>
    </>
  );
}