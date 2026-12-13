import type { Metadata } from "next";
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
      <PageHeader
        title="Meetings and visits"
        lede="Come and see what the club is about. Visitors are always welcome."
      />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
        <section aria-labelledby="schedule-heading">
          <h2 id="schedule-heading" className="font-heading text-2xl font-bold text-deep-navy">
            Schedule and venue
          </h2>
          <p className="mt-3 text-charcoal">
            The club meets weekly in Kimbolton. The exact day, time and venue
            are confirmed on the{" "}
            <Link href="/whats-on" className="font-medium text-brand-blue hover:underline">
              What&apos;s On calendar
            </Link>{" "}
            — the next meeting is listed there with access notes.
          </p>
          {meeting ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Next listed meeting: {meeting.venue}.
            </p>
          ) : null}
        </section>
        <section aria-labelledby="visit-heading">
          <h2 id="visit-heading" className="font-heading text-2xl font-bold text-deep-navy">
            Arranging a visit
          </h2>
          <p className="mt-3 text-charcoal">
            Just turn up, or get in touch first so someone can meet you.
            Access details for the venue are published with each meeting
            listing.
          </p>
          <div className="mt-5">
            <Button asChild>
              <Link href="/contact">Arrange a visit</Link>
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}