import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getPublicEvents } from "@/lib/content/access";
import { EVENTS, getEvent } from "@/lib/content/data";
import { formatDate } from "@/lib/format";

interface Props {
  params: Promise<{ slug: string }>;
}

/**
 * W5E §12.3: canonical /whats-on/[slug] resolved from the CMS (published,
 * public events); the static registry remains the degraded fallback.
 */
export async function generateStaticParams() {
  const events = await getPublicEvents({ limit: 200 });
  const slugs = new Set(events.map((e) => e.slug));
  for (const event of EVENTS) slugs.add(event.slug);
  return [...slugs].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = (await getPublicEvents({ limit: 200 })).find((e) => e.slug === slug) ?? getEvent(slug);
  return {
    title: event?.title ?? "Event",
    description: event?.description,
  };
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params;
  const cmsEvent =
    (await getPublicEvents({ limit: 200 })).find((e) => e.slug === slug) ?? null;
  const event = cmsEvent ?? getEvent(slug);
  if (!event) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/whats-on" className="hover:underline">
          ← What&apos;s On
        </Link>
      </nav>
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
    </article>
  );
}