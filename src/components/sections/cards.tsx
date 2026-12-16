import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, CalendarDays, MapPin, Leaf, Users, Globe2, Sprout } from "lucide-react";
import type { ClubEvent, NewsItem, Project } from "@/lib/content/data";
import { formatDate } from "@/lib/format";

const SOURCE_LABELS: Record<NewsItem["source"], string> = {
  club: "Club",
  district: "District 1070",
  gbi: "Rotary GB&I",
  international: "International",
};

const categoryLabels: Record<Project["category"], string> = {
  community: "Community", youth: "Youth", environment: "Environment", international: "International",
};
const categoryIcons = { community: Users, youth: Sprout, environment: Leaf, international: Globe2 };
const approvedProjectPhotos: Record<string, { src: string; alt: string }> = {
  "river-kym-wildlife-pond": { src: "/images/rotary/pond-pic-1.jpg", alt: "Rotary volunteers digging the River Kym wildlife pond" },
};
const cardClass = "kcrc-interactive-card relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border/80 bg-card text-card-foreground";
const titleClass = "text-card-title font-semibold leading-snug text-deep-navy";
const linkClass = "after:absolute after:inset-0 hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue";

function CardPhoto({ photo, portrait = false }: { photo: { src: string; alt: string }; portrait?: boolean }) {
  // The public CMS media accessors expose local approved photos; external images
  // must not bypass image rights or the Next.js remote-image allowlist.
  if (!photo.src.startsWith("/") || photo.src.startsWith("//")) return null;
  return (
    <div className="relative aspect-[16/9] overflow-hidden bg-muted">
      <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className={`object-cover ${portrait ? "object-top" : "object-center"}`} />
    </div>
  );
}

export function NewsCard({ item }: { item: NewsItem }) {
  const isClub = item.source === "club";
  const href = isClub ? `/news/${item.slug}` : item.url;
  return (
    <article className={cardClass}>
      {isClub && item.image ? <CardPhoto photo={item.image} portrait={item.image.portrait} /> : null}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-meta">
          <span className="rounded-full bg-secondary px-2.5 py-1 font-semibold text-brand-royal">{SOURCE_LABELS[item.source]}</span>
          <time dateTime={item.publishedAt} className="text-muted-foreground">{formatDate(item.publishedAt)}</time>
        </div>
        <h3 className={`mt-3 ${titleClass}`}>
          {href ? isClub ? <Link href={href} className={linkClass}>{item.title}</Link> :
            <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{item.title} <ArrowUpRight className="inline size-4" aria-hidden="true" /></a> : item.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-charcoal">{item.summary}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p className="text-meta text-muted-foreground">Source: {item.sourceLabel}</p>
          {href ? <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-brand-royal" /> : null}
        </div>
      </div>
    </article>
  );
}

export function EventCard({ event }: { event: ClubEvent }) {
  return (
    <article className={`${cardClass} p-5 sm:p-6`}>
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-brand-royal"><CalendarDays aria-hidden="true" className="size-6" /></span>
        <div className="min-w-0">
          <time dateTime={event.startsAt} className="text-meta font-semibold text-brand-royal">{formatDate(event.startsAt)}</time>
          <h3 className={`mt-1 ${titleClass}`}><Link href={`/whats-on/${event.slug}`} className={linkClass}>{event.title}</Link></h3>
        </div>
      </div>
      <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-charcoal"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-royal" />{event.venue}</p>
      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        {event.cancelled ? <p className="text-sm font-semibold text-destructive">Cancelled</p> : <span />}
        <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-brand-royal" />
      </div>
    </article>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  const photo = project.image ?? approvedProjectPhotos[project.slug];
  const Icon = categoryIcons[project.category];
  return (
    <article className={cardClass}>
      {photo ? <CardPhoto photo={photo} /> : null}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-2 text-meta font-semibold text-brand-royal">
          <span className="grid size-9 place-items-center rounded-lg bg-secondary"><Icon aria-hidden="true" className="size-5" /></span>
          {categoryLabels[project.category]}
        </div>
        <h3 className={titleClass}><Link href={`/our-work/${project.category}/${project.slug}`} className={linkClass}>{project.title}</Link></h3>
        <p className="mt-2 text-sm leading-relaxed text-charcoal">{project.summary}</p>
        <div className="mt-auto flex justify-end pt-5"><ArrowRight aria-hidden="true" className="size-5 text-brand-royal" /></div>
      </div>
    </article>
  );
}
