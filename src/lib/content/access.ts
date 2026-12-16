/**
 * Authoritative public content accessors (W5E, brief §12).
 *
 * The CMS (Payload) is the single source of truth for public content: every
 * accessor below queries through the Payload Local API with published-only
 * filters and explicit depth control, and degrades to an empty array (or
 * safe defaults) when the database is unreachable — a public page must never
 * 500 because the CMS is down.
 *
 * Media rights (§12.5): detail queries populate upload relations at depth 1
 * and strip any reference whose `rightsStatus` is `restricted` before the
 * doc reaches a page. List queries run at depth 0 and therefore never carry
 * media payloads at all.
 *
 * W5BD consumes these accessors exclusively (BUILD-PLAN-W5 contract); pages
 * must not query raw collections for public content.
 */
import type {
  ArticleImage,
  ClubEvent,
  NewsItem,
  Person,
  Project,
  ProjectCategory,
  ProjectStatus,
} from "./data";
import { EVENTS } from "./data";
import type { SourceConfig } from "@/lib/feeds/source-config";
import { CLUB, SITE_NAME, SITE_TAGLINE } from "./site";
import { formatDate } from "@/lib/format";

/** Public image reference after rights filtering (§12.5). */
export interface CmsImage {
  url: string;
  alt?: string;
}

/** News doc as exposed to public pages. Images are normalised to the
 *  editorial ArticleImage shape so templates have one render contract. */
export interface CmsNewsItem extends NewsItem {
  image?: ArticleImage;
}

/** Project doc as exposed to public pages. */
export interface CmsProject extends Project {
  media?: CmsImage[];
}

/** Editor-configurable site settings (Payload global `site-settings`). */
export interface SiteSettings {
  siteName: string;
  tagline: string;
  contactEmail: string;
  address: string;
  socialLinks: { label: string; url: string }[];
  featuredProjectSlugs: string[];
  featuredNewsSlugs: string[];
  featuredEventSlugs: string[];
  /** Verified, dated impact figure for the homepage (NumberFlow). */
  impact: {
    value: number;
    prefix: string;
    suffix: string;
    year: string;
    label: string;
    source: string;
  };
  heroImage: { src: string; alt: string; caption: string; credit: string };
}

/** Default settings: club identity facts from site.ts, no CMS overrides. */
export function defaultSiteSettings(): SiteSettings {
  return {
    siteName: SITE_NAME,
    tagline: SITE_TAGLINE,
    contactEmail: "enquiries@kimboltoncastlerotaryclub.org",
    address: "Kimbolton, Huntingdonshire, Cambridgeshire",
    socialLinks: [],
    featuredProjectSlugs: [],
    featuredNewsSlugs: [],
    featuredEventSlugs: [],
    impact: {
      value: 30,
      prefix: "£",
      suffix: "k+",
      year: "2026",
      label: "raised for local young people's causes by the Country Fayre",
      source: "Kimbolton Country Fayre, official site",
    },
    heroImage: {
      // W6C art direction (§5.3): club identity photograph — five members
      // in branded KCRC vests at a community event — at full hero
      // resolution. The previous default (kimbolton-castle-fayre.webp) was
      // 637×283 and read as another Country Fayre advertisement.
      src: "/images/rotary/fayre-volunteers.jpg",
      alt: "Five smiling club volunteers in bright yellow high-visibility vests, the nearest branded 'Rotary Club of Kimbolton Castle', stand on a grassy park site marked with pink course tape",
      caption: "Club volunteers at a community event",
      credit: "Photo: KCRC archive",
    },
  };
}

export interface AccessQueryOptions {
  limit?: number;
  category?: ProjectCategory;
}

/** Structural subset of the Payload Local API used here (test-injectable). */
export interface ContentPayloadLike {
  find(options: {
    collection: string;
    where?: Record<string, unknown>;
    sort?: string;
    limit?: number;
    depth?: number;
    pagination?: boolean;
  }): Promise<{ docs: ContentDoc[] }>;
  findGlobal(options: { slug: string; depth?: number }): Promise<ContentDoc>;
}

export interface ContentDoc {
  id?: number | string;
  [key: string]: unknown;
}

type PayloadFactory = () => Promise<ContentPayloadLike>;

/** Default factory: the app's Payload config, initialised lazily. */
const defaultPayload: PayloadFactory = async () => {
  const { getPayload } = await import("payload");
  const { default: config } = await import("@/payload/payload.config");
  const payload = await getPayload({ config });
  return payload as unknown as ContentPayloadLike;
};

let payloadPromise: Promise<ContentPayloadLike> | undefined;
let payloadFactory: PayloadFactory = defaultPayload;

/** Test seam: replace the payload factory (restored by restorePayloadFactory). */
export function setPayloadFactoryForTests(factory: PayloadFactory): void {
  payloadFactory = factory;
  payloadPromise = undefined;
}

export function restorePayloadFactory(): void {
  payloadFactory = defaultPayload;
  payloadPromise = undefined;
}

async function cms(): Promise<ContentPayloadLike | null> {
  try {
    payloadPromise ??= payloadFactory();
    return await payloadPromise;
  } catch {
    return null; // CMS unreachable: callers degrade to empty results.
  }
}

// ---------------------------------------------------------------------------
// Mapping helpers
// ---------------------------------------------------------------------------

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function strArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === "string");
}

/**
 * Lexical rich-text → plain paragraphs. Tolerant of the JSON shape produced
 * by @payloadcms/richtext-lexical; unknown nodes contribute nothing.
 */
export function lexicalToParagraphs(value: unknown): string[] {
  if (!value || typeof value !== "object") return [];
  const root = (value as { root?: { children?: unknown[] } }).root;
  if (!root || !Array.isArray(root.children)) return [];
  const paragraphs: string[] = [];
  for (const node of root.children) {
    if (!node || typeof node !== "object") continue;
    const n = node as { text?: unknown; children?: unknown[] };
    if (typeof n.text === "string" && n.text.trim()) {
      paragraphs.push(n.text.trim());
      continue;
    }
    if (Array.isArray(n.children)) {
      const text = n.children
        .map((c) => (c && typeof c === "object" && "text" in c ? str((c as { text: unknown }).text) : ""))
        .join("")
        .trim();
      if (text) paragraphs.push(text);
    }
  }
  return paragraphs;
}

/**
 * §12.5 media rights: a populated upload relation is only public when its
 * rightsStatus is not `restricted`. Unpopulated ids (depth 0) carry no
 * rights information and are dropped rather than guessed at.
 */
export function publicImage(value: unknown): CmsImage | undefined {
  if (!value || typeof value !== "object") return undefined;
  const doc = value as { url?: unknown; alt?: unknown; rightsStatus?: unknown };
  if (doc.rightsStatus === "restricted") return undefined;
  const url = str(doc.url);
  if (!url) return undefined;
  return { url, ...(str(doc.alt) ? { alt: str(doc.alt) } : {}) };
}

export function publicImages(value: unknown): CmsImage[] {
  if (!Array.isArray(value)) {
    const single = publicImage(value);
    return single ? [single] : [];
  }
  return value.map(publicImage).filter((img): img is CmsImage => img !== undefined);
}

const PROJECT_STATUSES: readonly ProjectStatus[] = [
  "planned",
  "active",
  "completed",
  "archived",
];

const EVENT_CATEGORIES = ["meeting", "social", "fundraiser", "district"] as const;

function toEventCategory(value: unknown): ClubEvent["category"] {
  const first = strArray(value)[0];
  if (first && (EVENT_CATEGORIES as readonly string[]).includes(first)) {
    return first as ClubEvent["category"];
  }
  return "social";
}

function docToNews(doc: ContentDoc, depth: number): CmsNewsItem {
  const slug = str(doc.slug) || String(doc.id ?? "");
  const body = lexicalToParagraphs(doc.content);
  const image = depth > 0 ? publicImage(doc.image) : undefined;
  return {
    slug,
    title: str(doc.title),
    summary: str(doc.summary),
    source: "club",
    sourceLabel: CLUB.name,
    publishedAt: str(doc.publishedDate) || str(doc.publishedAt) || str(doc.createdAt),
    url: `/news/${slug}`,
    ...(str(doc.author) ? { author: str(doc.author) } : {}),
    ...(body.length > 0 ? { body } : {}),
    ...(image
      ? { image: { src: image.url, alt: image.alt ?? "" } satisfies ArticleImage }
      : {}),
  };
}

function docToProject(doc: ContentDoc, depth: number): CmsProject {
  const slug = str(doc.slug) || String(doc.id ?? "");
  const category = str(doc.category) as ProjectCategory;
  const status = PROJECT_STATUSES.includes(doc.projectStatus as ProjectStatus)
    ? (doc.projectStatus as ProjectStatus)
    : "planned";
  const body = lexicalToParagraphs(doc.outcomes);
  const startDate = str(doc.startDate);
  const endDate = str(doc.endDate);
  const dates =
    startDate && endDate
      ? `${formatDate(startDate)} – ${formatDate(endDate)}`
      : startDate
        ? `From ${formatDate(startDate)}`
        : endDate
          ? `Until ${formatDate(endDate)}`
          : "";
  return {
    slug,
    category,
    title: str(doc.title),
    summary: str(doc.summary),
    body: body.length > 0 ? body : str(doc.summary) ? [str(doc.summary)] : [],
    status,
    featured: false,
    ...(str(doc.location) ? { location: str(doc.location) } : {}),
    ...(strArray(doc.partners).length > 0 ? { partners: strArray(doc.partners) } : {}),
    ...(dates ? { dates } : {}),
    ...(depth > 0 ? { media: publicImages(doc.media) } : {}),
  };
}

function docToEvent(doc: ContentDoc): ClubEvent {
  const slug = str(doc.slug) || String(doc.id ?? "");
  return {
    slug,
    title: str(doc.title),
    startsAt: str(doc.startDate),
    ...(str(doc.endDate) ? { endsAt: str(doc.endDate) } : {}),
    venue: str(doc.venue),
    description: str(doc.summary),
    category: toEventCategory(doc.categories),
    ...(str(doc.bookingUrl) ? { bookingUrl: str(doc.bookingUrl) } : {}),
    ...(str(doc.accessibility) ? { accessibility: str(doc.accessibility) } : {}),
    cancelled: doc.cancelled === true,
  };
}

function docToPerson(doc: ContentDoc): Person {
  return {
    name: str(doc.name),
    role: str(doc.role),
    ...(str(doc.term) ? { term: str(doc.term) } : {}),
    ...(str(doc.biography) ? { bio: str(doc.biography) } : {}),
  };
}

// ---------------------------------------------------------------------------
// Accessors (W5BD contract — signatures are stable)
// ---------------------------------------------------------------------------

/** Published club news, newest first. Degrades to [] when the CMS is down. */
export async function getPublishedNews(options: AccessQueryOptions = {}): Promise<CmsNewsItem[]> {
  const payload = await cms();
  if (!payload) return [];
  try {
    const { docs } = await payload.find({
      collection: "news",
      where: { status: { equals: "published" } },
      sort: "-publishedDate",
      limit: options.limit ?? 50,
      depth: 0,
      pagination: false,
    });
    return docs
      .map((doc) => docToNews(doc, 0))
      .filter((item) => item.slug && item.title);
  } catch {
    return [];
  }
}

/** Syndicated news from the imported-items collection, by source key. */
export async function getImportedNews(source: Pick<SourceConfig, "id" | "level" | "attribution">, limit = 12): Promise<CmsNewsItem[]> {
  const payload = await cms();
  if (!payload) return [];
  try {
    const { docs } = await payload.find({
      collection: "imported-items",
      where: {
        and: [
          { visibility: { equals: "public" } },
          { moderationState: { equals: "approved" } },
          { isEvent: { equals: false } },
          { feedSource: { equals: source.id } },
        ],
      },
      sort: "-publishedAtSource",
      limit,
      depth: 0,
      pagination: false,
    });
    return docs
      .map((doc) => ({
        slug: `imported-${doc.id}`,
        title: String(doc.title ?? ""),
        summary: String(doc.excerpt ?? ""),
        publishedAt: String(doc.publishedAtSource ?? ""),
        source: source.level,
        sourceLabel: source.attribution,
        url: String(doc.canonicalUrl ?? ""),
        author: doc.authorCredit ? String(doc.authorCredit) : undefined,
        image: doc.imageUrl ? { src: String(doc.imageUrl), alt: String(doc.title ?? "") } : undefined,
      }))
      .filter((item) => item.title && item.url);
  } catch {
    return [];
  }
}

/** A single published news doc by slug, or null when absent/unpublished. */
export async function getNewsBySlug(slug: string): Promise<CmsNewsItem | null> {
  if (!slug) return null;
  const payload = await cms();
  if (!payload) return null;
  try {
    const { docs } = await payload.find({
      collection: "news",
      where: { and: [{ slug: { equals: slug } }, { status: { equals: "published" } }] },
      limit: 1,
      depth: 1, // populate image so rights can be checked (§12.5)
      pagination: false,
    });
    const doc = docs[0];
    if (!doc) return null;
    return docToNews(doc, 1);
  } catch {
    return null;
  }
}

/** Published projects, optionally by area-of-work category. Degrades to []. */
export async function getPublishedProjects(options: AccessQueryOptions = {}): Promise<CmsProject[]> {
  const payload = await cms();
  if (!payload) return [];
  try {
    const where: Record<string, unknown> = { status: { equals: "published" } };
    if (options.category) {
      where.and = [{ status: { equals: "published" } }, { category: { equals: options.category } }];
      delete where.status;
    }
    const { docs } = await payload.find({
      collection: "projects",
      where,
      sort: "title",
      limit: options.limit ?? 100,
      depth: 0,
      pagination: false,
    });
    return docs
      .map((doc) => docToProject(doc, 0))
      .filter((project) => project.slug && project.title);
  } catch {
    return [];
  }
}

/** A single published project by slug, or null when absent/unpublished. */
export async function getProjectBySlug(slug: string): Promise<CmsProject | null> {
  if (!slug) return null;
  const payload = await cms();
  if (!payload) return null;
  try {
    const { docs } = await payload.find({
      collection: "projects",
      where: { and: [{ slug: { equals: slug } }, { status: { equals: "published" } }] },
      limit: 1,
      depth: 1, // populate media so rights can be checked (§12.5)
      pagination: false,
    });
    const doc = docs[0];
    if (!doc) return null;
    return docToProject(doc, 1);
  } catch {
    return null;
  }
}

/** Published, public events, soonest first. Degrades to []. */
export async function getPublicEvents(options: AccessQueryOptions = {}): Promise<ClubEvent[]> {
  const payload = await cms();
  if (!payload) return [];
  try {
    const { docs } = await payload.find({
      collection: "events",
      where: {
        and: [
          { status: { equals: "published" } },
          { visibility: { equals: "public" } },
        ],
      },
      sort: "startDate",
      limit: options.limit ?? 100,
      depth: 0,
      pagination: false,
    });
    return docs
      .map((doc) => docToEvent(doc))
      .filter((event) => event.slug && event.title && event.startsAt);
  } catch {
    return [];
  }
}

/** Public calendar: the CMS overrides bundled entries with matching slugs. */
export async function getCalendarEvents(): Promise<ClubEvent[]> {
  const items = new Map(EVENTS.map((event) => [event.slug, event]));
  for (const event of await getPublicEvents({ limit: 200 })) items.set(event.slug, event);
  return [...items.values()].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

/**
 * Site settings from the `site-settings` global, merged over the club
 * identity defaults. Degrades to defaults when the global or the CMS is
 * unavailable.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  const defaults = defaultSiteSettings();
  const payload = await cms();
  if (!payload) return defaults;
  try {
    const global = await payload.findGlobal({ slug: "site-settings", depth: 0 });
    if (!global || typeof global !== "object") return defaults;
    const social = Array.isArray(global.socialLinks)
      ? global.socialLinks
          .map((link) => {
            if (!link || typeof link !== "object") return null;
            const l = link as { label?: unknown; url?: unknown };
            return str(l.label) && str(l.url)
              ? { label: str(l.label), url: str(l.url) }
              : null;
          })
          .filter((l): l is { label: string; url: string } => l !== null)
      : [];
    return {
      siteName: str(global.siteName) || defaults.siteName,
      tagline: str(global.tagline) || defaults.tagline,
      contactEmail: str(global.contactEmail) || defaults.contactEmail,
      address: str(global.address) || defaults.address,
      socialLinks: social.length > 0 ? social : defaults.socialLinks,
      featuredProjectSlugs: strArray(global.featuredProjectSlugs),
      featuredNewsSlugs: strArray(global.featuredNewsSlugs),
      featuredEventSlugs: strArray(global.featuredEventSlugs),
      impact: defaults.impact,
      heroImage: defaults.heroImage,
    };
  } catch {
    return defaults;
  }
}

/** Published people with publication consent, by role. Degrades to []. */
export async function getPeople(): Promise<Person[]> {
  const payload = await cms();
  if (!payload) return [];
  try {
    const { docs } = await payload.find({
      collection: "people",
      where: {
        and: [
          { status: { equals: "published" } },
          { publicationPermission: { equals: true } },
        ],
      },
      sort: "role",
      limit: 100,
      depth: 0,
      pagination: false,
    });
    return docs
      .map((doc) => docToPerson(doc))
      .filter((person) => person.name && person.role);
  } catch {
    return [];
  }
}