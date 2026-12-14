import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { EventCard } from "@/components/sections/cards";
import { PageHeader } from "@/components/sections/page-header";
import { getPublicEvents } from "@/lib/content/access";
import { pastEvents, upcomingEvents } from "@/lib/content/data";
import { todayIso } from "@/lib/format";

// CMS-backed content: no static prerender; revalidate per request.
export const revalidate = 0;

export const metadata: Metadata = {
  title: "What's On",
  description:
    "Public calendar for Kimbolton Castle Rotary Club: meetings, social events, the Country Fayre and district events.",
};

interface Props {
  searchParams: Promise<{ view?: string; category?: string }>;
}

const CATEGORIES = [
  { value: "", label: "All categories" },
  { value: "meeting", label: "Meetings" },
  { value: "social", label: "Social" },
  { value: "fundraiser", label: "Fundraisers" },
  { value: "district", label: "District" },
];

export default async function WhatsOnPage({ searchParams }: Props) {
  await connection();
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12">
          <p className="text-charcoal">Loading calendar…</p>
        </div>
      }
    >
      <CalendarHub searchParams={searchParams} />
    </Suspense>
  );
}

async function CalendarHub({ searchParams }: Props) {
  const params = await searchParams;
  const view = params.view === "past" ? "past" : "upcoming";
  const category = params.category ?? "";
  const today = todayIso();

  // W5E §12: CMS events are authoritative; static registry is the fallback.
  const cmsEvents = await getPublicEvents({ limit: 200 });
  const cmsSlugs = new Set(cmsEvents.map((e) => e.slug));
  const staticBase = view === "past" ? pastEvents(today) : upcomingEvents(today);
  const base = [
    ...cmsEvents,
    ...staticBase.filter((e) => !cmsSlugs.has(e.slug)),
  ].sort((a, b) =>
    view === "past" ? b.startsAt.localeCompare(a.startsAt) : a.startsAt.localeCompare(b.startsAt),
  );
  const events = category
    ? base.filter((e) => e.category === category)
    : base;

  return (
    <>
      <PageHeader
        title="What's on"
        lede="Upcoming public events and meetings. Past events are kept for reference."
      />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <form method="get" action="/whats-on" className="mb-8 flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <label htmlFor="filter-view" className="block text-sm font-medium">
              View
            </label>
            <select
              id="filter-view"
              name="view"
              defaultValue={view}
              className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="upcoming">Upcoming</option>
              <option value="past">Past</option>
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="filter-category" className="block text-sm font-medium">
              Category
            </label>
            <select
              id="filter-category"
              name="category"
              defaultValue={category}
              className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="h-8 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            Apply
          </button>
          <Link
            href="/whats-on"
            className="h-8 inline-flex items-center text-sm text-brand-blue underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            Reset
          </Link>
        </form>

        {events.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.slug} event={event} />
            ))}
          </div>
        ) : (
          <p className="text-charcoal">
            No events match these filters.{" "}
            <Link href="/whats-on" className="text-brand-blue underline underline-offset-4">
              Clear filters
            </Link>
            .
          </p>
        )}

        <p className="mt-10 text-sm text-muted-foreground">
          Want events by email or calendar? See our{" "}
          <a href="/rss.xml" className="text-brand-blue underline underline-offset-4">
            RSS feed
          </a>{" "}
          and{" "}
          <a href="/feeds/events.ics" className="text-brand-blue underline underline-offset-4">
            calendar feed
          </a>
          .
        </p>
      </div>
    </>
  );
}