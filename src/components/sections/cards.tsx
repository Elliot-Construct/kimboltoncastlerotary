import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ClubEvent, NewsItem, Project } from "@/lib/content/data";
import { formatDate } from "@/lib/format";

const SOURCE_STYLES: Record<NewsItem["source"], string> = {
  club: "bg-brand-navy text-white",
  district: "bg-brand-blue text-white",
  gbi: "bg-deep-navy text-white",
  international: "bg-charcoal text-white",
};

const SOURCE_LABELS: Record<NewsItem["source"], string> = {
  club: "Club",
  district: "District 1070",
  gbi: "Rotary GB&I",
  international: "International",
};

export function NewsCard({ item }: { item: NewsItem }) {
  const isClub = item.source === "club";
  const href = isClub ? `/news/${item.slug}` : item.url;
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${SOURCE_STYLES[item.source]}`}
          >
            {SOURCE_LABELS[item.source]}
          </span>
          <time dateTime={item.publishedAt} className="text-xs text-muted-foreground">
            {formatDate(item.publishedAt)}
          </time>
        </div>
        <CardTitle className="text-card-title">
          {href ? (
            isClub ? (
              <Link
                href={href}
                className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                {item.title}
              </Link>
            ) : (
              <a
                href={href}
                rel="noopener noreferrer"
                target="_blank"
                className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                {item.title} ↗
              </a>
            )
          ) : (
            item.title
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-charcoal">{item.summary}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Source: {item.sourceLabel}
        </p>
      </CardContent>
    </Card>
  );
}

export function EventCard({ event }: { event: ClubEvent }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <time dateTime={event.startsAt} className="text-xs font-semibold uppercase tracking-wide text-brand-blue">
          {formatDate(event.startsAt)}
        </time>
        <CardTitle className="text-card-title">
          <Link
            href={`/whats-on/${event.slug}`}
            className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            {event.title}
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-charcoal">{event.venue}</p>
        {event.cancelled ? (
          <p className="mt-2 text-sm font-medium text-destructive">Cancelled</p>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-card-title">
          <Link
            href={`/our-work/${project.category}/${project.slug}`}
            className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            {project.title}
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-charcoal">{project.summary}</p>
      </CardContent>
    </Card>
  );
}