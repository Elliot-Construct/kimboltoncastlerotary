import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import { getPublicEvents } from "@/lib/content/access";
import { EVENTS } from "@/lib/content/data";
import { formatDate } from "@/lib/format";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return EVENTS.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event =
    (await getPublicEvents()).find((e) => e.slug === slug) ??
    EVENTS.find((e) => e.slug === slug);
  return {
    title: event?.title ?? "Event",
    description: event?.description,
  };
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params;
  const all = await getPublicEvents();
  // CMS events are authoritative; the static registry is the fallback so
  // detail links for non-CMS events never 404 (W5H visual review finding).
  const event =
    all.find((e) => e.slug === slug) ?? EVENTS.find((e) => e.slug === slug);
  if (!event) notFound();

  const related = all.filter((e) => e.slug !== slug).slice(0, 3);

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { href: "/news-and-events", label: "News & Events" },
          { href: "/whats-on", label: "What's On" },
          { label: event.title },
        ]}
      />
      <h1 className="mt-4 font-heading text-3xl font-bold text-deep-navy sm:text-4xl">
        {event.title}
      </h1>
      <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-medium text-deep-navy">Date</dt>
          <dd className="text-charcoal">
            <time dateTime={event.startsAt}>{formatDate(event.startsAt)}</time>
            {event.endsAt ? (
              <>
                {" – "}
                <time dateTime={event.endsAt}>{formatDate(event.endsAt)}</time>
              </>
            ) : null}
          </dd>
        </div>
        <div>
          <dt className="font-medium text-deep-navy">Venue</dt>
          <dd className="text-charcoal">{event.venue}</dd>
        </div>
      </dl>
      {event.cancelled ? (
        <p className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm font-medium text-destructive">
          This event has been cancelled.
        </p>
      ) : null}
      <p className="mt-6 max-w-prose text-charcoal">{event.description}</p>
      {event.accessibility ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Accessibility: {event.accessibility}
        </p>
      ) : null}
      <div className="mt-8 flex flex-wrap gap-3">
        {event.bookingUrl ? (
          <Button asChild>
            <a href={event.bookingUrl} rel="noopener noreferrer" target="_blank">
              Booking / official information ↗
            </a>
          </Button>
        ) : null}
        <Button asChild variant="outline">
          <Link href="/contact">Ask about this event</Link>
        </Button>
      </div>

      <RelatedLinks
        title="Other events"
        links={[
          ...related.map((e) => ({
            href: `/whats-on/${e.slug}`,
            label: e.title,
          })),
          { href: "/whats-on", label: "Full calendar" },
        ]}
      />
    </article>
  );
}