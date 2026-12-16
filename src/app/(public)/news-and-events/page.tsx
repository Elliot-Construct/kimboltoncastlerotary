import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { PageHeader } from "@/components/sections/page-header";
import { PhotoTile } from "@/components/sections/photo-tile";
import { EventCard, NewsCard } from "@/components/sections/cards";
import { BentoGrid } from "@/components/creative/bento-grid";
import { getPublishedNews, getCalendarEvents } from "@/lib/content/access";
import { NEWS } from "@/lib/content/data";
import { todayIso } from "@/lib/format";

// CMS-backed content: no static prerender; revalidate per request.
export const revalidate = 0;

export const metadata: Metadata = {
  title: "News & Events",
  description:
    "Club stories, district and Rotary headlines, and the public calendar for Kimbolton Castle Rotary Club.",
};

/**
 * News & Events landing page per the W5 brief §9.3: a photographic discovery
 * page merging club news, wider Rotary headlines and the public calendar,
 * with explicit routes into /news and /whats-on. Tiles are links; no
 * hover-only discovery.
 */
export default async function NewsAndEventsPage() {
  await connection();
  const [cmsNews, events] = await Promise.all([getPublishedNews(), getCalendarEvents()]);
  // Local-first (matches /news): static club stories lead, CMS versions win
  // when they share a slug, then remaining CMS club items. External headlines
  // come from the CMS/feed merge only.
  const cmsBySlug = new Map(cmsNews.map((n) => [n.slug, n]));
  const clubNews = [
    ...NEWS.filter((n) => n.source === "club").map((n) => cmsBySlug.get(n.slug) ?? n),
    ...cmsNews.filter((n) => n.source === "club" && !NEWS.some((item) => item.slug === n.slug)),
  ].slice(0, 2);
  const upcoming = events.filter((e) => !e.cancelled && e.startsAt >= todayIso());

  return (
    <>
      <PageHeader
        title="News & Events"
        lede="Club stories first, then verified headlines from across Rotary — plus everything coming up on the public calendar."
      />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <section aria-labelledby="discover-heading">
          <h2
            id="discover-heading"
            className="font-heading text-section font-bold text-deep-navy"
          >
            Where to start
          </h2>
          <BentoGrid className="mt-6">
            <PhotoTile
              span="wide"
              href="/news"
              src="/images/rotary/quiz-team-2025.jpg"
              alt="Five smiling quiz team members stand in a community hall, the central member holding a large wooden shield-style award plaque"
              title="News & Stories"
              where="Kimbolton · District 1070 · GB&I · International"
              why="One hub for club stories and verified Rotary headlines, every item attributed to its source."
              what="Read the full news hub with source filters, local first."
              caption="District Quiz champions, April 2025"
              credit="KCRC archive"
            />
            <PhotoTile
              href="/whats-on"
              src="/images/rotary/country-fayre-classic-cars.jpg"
              alt="A smiling man in a bowler hat, waistcoat and cravat poses beside a maroon 1920s Rolls-Royce with chrome grille at an outdoor classic car show"
              title="What's On"
              where="Kimbolton Castle grounds and beyond"
              why="Meetings, social events, the Country Fayre and district dates in one public calendar."
              what="Browse upcoming and past events, with access notes and subscriptions."
              caption="Classic cars at the Kimbolton Country Fayre"
              credit="KCRC archive"
            />
            <PhotoTile
              href="/country-fayre"
              src="/images/rotary/fayre-volunteers.jpg"
              alt="Five smiling volunteers in yellow hi-vis vests stand on a grassy park site marked with pink course tape; one vest reads Rotary Club of Kimbolton Castle"
              title="The Country Fayre"
              where="Kimbolton Castle grounds"
              why="Our biggest fundraising day, organised through the Charitable Trust."
              what="What it is, who runs it, and where to get tickets."
              caption="KCRC volunteers at a community event"
              credit="KCRC archive"
            />
          </BentoGrid>
        </section>

        <section aria-labelledby="club-news-heading" className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="club-news-heading"
              className="font-heading text-section font-bold text-deep-navy"
            >
              Latest club news
            </h2>
            <Link
              href="/news?source=club"
              className="text-sm font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            >
              All club news →
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {clubNews.map((item) => (
              <NewsCard key={item.slug} item={item} />
            ))}
          </div>
        </section>

        <section aria-labelledby="wider-news-heading" className="mt-12">
          <h2
            id="wider-news-heading"
            className="font-heading text-section font-bold text-deep-navy"
          >
            Beyond the club
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["district", "District 1070"],
              ["gbi", "Rotary Great Britain & Ireland"],
              ["international", "Rotary International"],
            ].map(([source, label]) => (
              <Link key={source} href={`/news?source=${source}`} className="rounded-xl border border-border bg-card p-5 font-semibold text-deep-navy transition-colors hover:text-brand-blue">
                {label} →
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="events-heading" className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="events-heading"
              className="font-heading text-section font-bold text-deep-navy"
            >
              Upcoming events
            </h2>
            <Link
              href="/whats-on"
              className="text-sm font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            >
              Full calendar →
            </Link>
          </div>
          {upcoming.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {upcoming.slice(0, 3).map((event) => (
                <EventCard key={event.slug} event={event} />
              ))}
            </div>
          ) : (
            <p className="mt-4 text-charcoal">
              No public events listed right now — the full calendar keeps past
              and future dates.
            </p>
          )}
        </section>
      </div>
    </>
  );
}