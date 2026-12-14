/**
 * Typed content access layer — the W5BD ↔ W5E contract (BUILD-PLAN-W5.md).
 *
 * Public pages consume these accessors, never raw arrays from data.ts. The
 * implementations here are static (seed records from data.ts); W5E replaces
 * them with CMS-backed queries. Signatures are stable and async so the CMS
 * swap needs no call-site changes.
 */

import {
  EVENTS,
  NEWS,
  PEOPLE,
  PROJECTS,
  type ClubEvent,
  type NewsItem,
  type Person,
  type Project,
} from "./data";
import { CLUB, SITE_NAME, SITE_TAGLINE } from "./site";

/** Verified, dated impact figure shown on the homepage (PLAN §4 item 5). */
export interface SiteImpactFigure {
  /** Animated value for NumberFlow (30 → "£30k+"). */
  value: number;
  prefix: string;
  suffix: string;
  year: string;
  label: string;
  source: string;
}

/** Global site configuration surfaced by getSiteSettings(). */
export interface SiteSettings {
  clubName: string;
  tagline: string;
  district: string;
  charity: {
    trustName: string;
    registeredCharityNumber: string;
  };
  impact: SiteImpactFigure;
  heroImage: {
    src: string;
    alt: string;
    caption: string;
    credit: string;
  };
}

/**
 * Published news, newest first. Static implementation: the seed records in
 * data.ts are all published. W5E: CMS news where status = published.
 */
export async function getPublishedNews(): Promise<NewsItem[]> {
  return [...NEWS].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** A single news item by slug, or undefined when absent. */
export async function getNewsBySlug(slug: string): Promise<NewsItem | undefined> {
  return NEWS.find((n) => n.slug === slug);
}

/** Published projects. Static implementation: all seed projects are published. */
export async function getPublishedProjects(): Promise<Project[]> {
  return [...PROJECTS];
}

/** A single project by slug (slugs are unique across categories), or undefined. */
export async function getProjectBySlug(slug: string): Promise<Project | undefined> {
  return PROJECTS.find((p) => p.slug === slug);
}

/**
 * Public events, soonest first. Static implementation: every seed event is
 * public. W5E: CMS events flagged public, excluding drafts.
 */
export async function getPublicEvents(): Promise<ClubEvent[]> {
  return [...EVENTS].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

/** Site-wide settings: identity, charity, verified impact figure, hero image. */
export async function getSiteSettings(): Promise<SiteSettings> {
  return {
    clubName: SITE_NAME,
    tagline: SITE_TAGLINE,
    district: CLUB.district,
    charity: {
      trustName: CLUB.charity.trustName,
      registeredCharityNumber: CLUB.charity.registeredCharityNumber,
    },
    impact: {
      value: 30,
      prefix: "£",
      suffix: "k+",
      year: "2026",
      label: "raised for local young people's causes by the Country Fayre",
      source: "Kimbolton Country Fayre, official site",
    },
    heroImage: {
      src: "/images/rotary/kimbolton-castle-fayre.webp",
      alt:
        "Kimbolton Castle's yellow-brick portico and balustraded roof rise above a sunny fayre field of white-canopy stalls and crowds, framed by trees",
      caption: "The Country Fayre beneath Kimbolton Castle",
      credit: "Photo: KCRC archive",
    },
  };
}

/** Approved officers and member profiles. */
export async function getPeople(): Promise<Person[]> {
  return [...PEOPLE];
}