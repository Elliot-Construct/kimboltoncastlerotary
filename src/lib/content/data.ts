/**
 * Frontend content records for P0 routes.
 *
 * These are the seed records the public pages render until the CMS (W2-cms)
 * and content wave (W2-content) land. Facts come from PLAN.md §5 migration
 * items and docs/source-registry.md; no figures are invented — unverified
 * numbers are omitted per PLAN §1 and §4 (homepage item 5).
 */

export type ProjectCategory = "community" | "youth" | "environment" | "international";
export type ProjectStatus = "planned" | "active" | "completed" | "archived";

export interface Project {
  slug: string;
  category: ProjectCategory;
  title: string;
  summary: string;
  body: string[];
  status: ProjectStatus;
  featured: boolean;
  location?: string;
  partners?: string[];
}

export interface NewsItem {
  slug: string;
  title: string;
  summary: string;
  source: "club" | "district" | "gbi" | "international";
  sourceLabel: string;
  publishedAt: string; // ISO date
  url?: string; // external original for non-club items
  author?: string;
  topic?: string;
}

export interface ClubEvent {
  slug: string;
  title: string;
  startsAt: string; // ISO date (YYYY-MM-DD)
  endsAt?: string;
  venue: string;
  description: string;
  category: "meeting" | "social" | "fundraiser" | "district";
  bookingUrl?: string;
  accessibility?: string;
  cancelled?: boolean;
}

export interface Person {
  name: string;
  role: string;
  term?: string;
  bio?: string;
}

export interface ImpactRecord {
  id: string;
  title: string;
  description: string;
  year?: string;
  fund?: string;
  evidence?: string;
}

export interface TrustReport {
  year: string;
  title: string;
  summary: string;
  href?: string;
}

export interface Opportunity {
  slug: string;
  type: "membership" | "volunteering" | "support";
  title: string;
  summary: string;
  eligibility?: string;
  deadline?: string;
}

export const PROJECTS: Project[] = [
  {
    slug: "river-kym-wildlife-pond",
    category: "community",
    title: "River Kym wildlife pond",
    summary:
      "A community-built wildlife pond beside the River Kym, created and maintained with local volunteers.",
    body: [
      "The club helped create a wildlife pond on the River Kym at Kimbolton, built and maintained with local volunteers.",
      "The pond gives dragonflies, amphibians and birds a new home in the village and is a hands-on project for members of all ages.",
    ],
    status: "completed",
    featured: true,
    location: "River Kym, Kimbolton",
  },
  {
    slug: "crocus-planting",
    category: "community",
    title: "Crocus planting",
    summary:
      "Annual bulb planting that puts colour across Kimbolton ahead of spring.",
    body: [
      "Each autumn the club plants crocus bulbs around the village, continuing a long-running tradition of greening Kimbolton from the ground up.",
    ],
    status: "active",
    featured: false,
    location: "Kimbolton",
  },
  {
    slug: "calvert-trust",
    category: "community",
    title: "Calvert Trust partnership",
    summary:
      "Support for Calvert Trust, the adventure centre making outdoor activity possible for disabled people and their families.",
    body: [
      "The club supports Calvert Trust, where disabled people and their families take part in adventure activities at outdoor centres.",
      "Fundraising from club events helps underwrite visits and equipment.",
    ],
    status: "active",
    featured: false,
    partners: ["Calvert Trust"],
  },
  {
    slug: "scouts-guides-rainbows",
    category: "community",
    title: "Scouts, Guides and Rainbows",
    summary:
      "Practical support for the village's Scout, Guide and Rainbow groups.",
    body: [
      "The club supports Kimbolton's Scouts, Guides and Rainbows with equipment, fundraising help and Rotarians who lend a hand at group activities.",
    ],
    status: "active",
    featured: false,
    location: "Kimbolton",
  },
  {
    slug: "grafham-water-sailability",
    category: "community",
    title: "Grafham Water Sailability",
    summary:
      "Support for sailing at Grafham Water for people who might not otherwise get on the water.",
    body: [
      "The club supports Grafham Water Sailability, giving people with disabilities and limited mobility the chance to sail on Grafham Water.",
    ],
    status: "active",
    featured: false,
    partners: ["Grafham Water Sailability"],
  },
  {
    slug: "ryla",
    category: "youth",
    title: "RYLA — Rotary Youth Leadership Awards",
    summary:
      "Leadership development for young people in District 1070, hosted through the club's district involvement.",
    body: [
      "RYLA is Rotary's leadership programme for young people. Club members support the district programme and welcome young participants into the club.",
      "Legacy path /ryla on the Country Fayre site migrates here.",
    ],
    status: "active",
    featured: true,
  },
  {
    slug: "creative-competitions",
    category: "youth",
    title: "Young writer, artist, photographer and environmentalist competitions",
    summary:
      "Annual competitions that give young people in the district a stage for writing, art, photography and environmental ideas.",
    body: [
      "The club runs and supports young writer, young artist, young photographer and young environmentalist competitions, with winners recognised at district level.",
    ],
    status: "active",
    featured: false,
  },
  {
    slug: "end-plastic-soup",
    category: "environment",
    title: "End Plastic Soup",
    summary:
      "The club's campaign and clean-up work against plastic pollution in local waterways.",
    body: [
      "End Plastic Soup is the club's flagship environmental work: raising awareness and collecting plastic from local waters.",
      "Legacy path /end-plastic-soup on the Country Fayre site migrates here.",
    ],
    status: "active",
    featured: true,
    location: "Local waterways",
  },
  {
    slug: "zambia-education",
    category: "international",
    title: "Zambia education projects",
    summary:
      "Support for education projects in Zambia, one of the club's long-standing international partnerships.",
    body: [
      "The club supports education projects in Zambia, helping schools and children there with materials and funding.",
    ],
    status: "active",
    featured: false,
    location: "Zambia",
  },
  {
    slug: "shelterbox",
    category: "international",
    title: "ShelterBox",
    summary:
      "Fundraising and awareness for ShelterBox emergency shelter and support after disasters.",
    body: [
      "The club raises funds and awareness for ShelterBox, which delivers shelter and comfort kits to families displaced by disaster.",
    ],
    status: "active",
    featured: false,
    partners: ["ShelterBox"],
  },
];

export const NEWS: NewsItem[] = [
  {
    slug: "district-quiz-champions",
    title: "District quiz champions",
    summary:
      "The club's quiz team crowned district champions — legacy story migrated from the Country Fayre site.",
    source: "club",
    sourceLabel: "Kimbolton Castle Rotary Club",
    publishedAt: "2026-11-14",
    topic: "Club life",
  },
  {
    slug: "alex-tudor-charter-night",
    title: "Alex Tudor charter night",
    summary:
      "Charter night celebrations with the district, including a charter dinner in Alex Tudor's honour.",
    source: "club",
    sourceLabel: "Kimbolton Castle Rotary Club",
    publishedAt: "2026-10-03",
    topic: "Club life",
  },
  {
    slug: "burns-night-2027",
    title: "Burns Night returns",
    summary:
      "The club's Burns Night supper returns with haggis, neeps and tatties and a programme of Robert Burns readings.",
    source: "club",
    sourceLabel: "Kimbolton Castle Rotary Club",
    publishedAt: "2026-12-01",
    topic: "Club life",
  },
  {
    slug: "district-1070-magazine-edition",
    title: "District 1070 magazine — current edition",
    summary:
      "The latest District 1070 magazine edition, curated by the club's communications lead.",
    source: "district",
    sourceLabel: "District 1070",
    publishedAt: "2026-12-01",
    url: "https://www.rotary1070news.org/PDF_Flip/index.html",
    topic: "District",
  },
  {
    slug: "rotary-gbi-news",
    title: "Rotary GB&I news",
    summary:
      "National news and public campaigns from Rotary Great Britain & Ireland.",
    source: "gbi",
    sourceLabel: "Rotary GB&I",
    publishedAt: "2026-12-10",
    url: "https://www.rotarygbi.org/news/",
    topic: "National",
  },
  {
    slug: "rotary-international-news",
    title: "Rotary International news",
    summary:
      "International news and campaigns from Rotary International.",
    source: "international",
    sourceLabel: "Rotary International",
    publishedAt: "2026-12-11",
    url: "https://www.rotary.org/",
    topic: "International",
  },
];

export const EVENTS: ClubEvent[] = [
  {
    slug: "weekly-meeting",
    title: "Weekly club meeting",
    startsAt: "2026-12-15",
    venue: "Kimbolton (venue confirmed on the meetings page)",
    description:
      "The club's regular weekly meeting: speakers, club business and fellow Rotarians. Visitors are always welcome — arrange a visit through the contact form.",
    category: "meeting",
    accessibility: "Ground-floor venue; access details confirmed with the meetings page.",
  },
  {
    slug: "burns-night-supper",
    title: "Burns Night supper",
    startsAt: "2027-01-25",
    venue: "Kimbolton",
    description:
      "Traditional Burns Supper with haggis, neeps and tatties, poetry and song. Tickets via the club.",
    category: "social",
  },
  {
    slug: "charter-dinner",
    title: "Charter dinner",
    startsAt: "2027-02-06",
    venue: "Kimbolton",
    description:
      "The club's charter dinner celebrating the club's founding, with district guests.",
    category: "social",
  },
  {
    slug: "country-fayre-2027",
    title: "Country Fayre & Classic Car Show",
    startsAt: "2027-07-18",
    venue: "Kimbolton Castle grounds (Kimbolton School)",
    description:
      "The annual Country Fayre, organised by the club's charitable trust with Bedford Castle Rotary Club. Official tickets and information at kimboltoncountryfayre.com.",
    category: "fundraiser",
    bookingUrl: "https://kimboltoncountryfayre.com",
    accessibility: "Blue badge parking and pedestrian entrance details on the Fayre site map.",
  },
];

export const PEOPLE: Person[] = [
  { name: "Club President", role: "President", term: "2026–27" },
  { name: "Club Vice President", role: "Vice President", term: "2026–27" },
  { name: "Club Secretary", role: "Secretary", term: "2026–27" },
  { name: "Club Treasurer", role: "Treasurer", term: "2026–27" },
];

export const IMPACT_RECORDS: ImpactRecord[] = [
  {
    id: "fayre-causes",
    title: "Country Fayre fundraising",
    description:
      "Net proceeds of the Country Fayre support local young people's causes and the trust's projects. Verified figures are published with each annual report.",
    fund: "Country Fayre",
  },
  {
    id: "local-grants",
    title: "Local causes supported",
    description:
      "The club and trust support local causes including Scouts, Guides and Rainbows, Calvert Trust and Grafham Water Sailability. Dated, verified amounts appear here as they are approved.",
  },
];

export const TRUST_REPORTS: TrustReport[] = [
  {
    year: "2026",
    title: "Annual report and accounts",
    summary:
      "The trust's annual report and accounts. The approved document is published here when trustees sign it off.",
  },
];

export const OPPORTUNITIES: Opportunity[] = [
  {
    slug: "visit-a-meeting",
    type: "membership",
    title: "Visit a meeting",
    summary:
      "Come along to a meeting and see if Rotary is for you. No obligation — just tea, conversation and a look around.",
  },
  {
    slug: "volunteer-with-us",
    type: "volunteering",
    title: "Volunteer on club projects",
    summary:
      "Help with pond maintenance, bulb planting, the Fayre and End Plastic Soup clean-ups. No Rotary membership needed.",
  },
  {
    slug: "support-a-cause",
    type: "support",
    title: "Support a club or trust cause",
    summary:
      "Approved routes to support the club's and trust's work, including the Country Fayre.",
  },
];

export function getProject(category: string, slug: string): Project | undefined {
  return PROJECTS.find((p) => p.category === category && p.slug === slug);
}

export function getNews(slug: string): NewsItem | undefined {
  return NEWS.find((n) => n.slug === slug);
}

export function getEvent(slug: string): ClubEvent | undefined {
  return EVENTS.find((e) => e.slug === slug);
}

export function projectsByCategory(category: ProjectCategory): Project[] {
  return PROJECTS.filter((p) => p.category === category);
}

export function featuredProjects(): Project[] {
  return PROJECTS.filter((p) => p.featured);
}

export function upcomingEvents(from: string): ClubEvent[] {
  return EVENTS.filter((e) => !e.cancelled && e.startsAt >= from).sort((a, b) =>
    a.startsAt.localeCompare(b.startsAt),
  );
}

export function pastEvents(before: string): ClubEvent[] {
  return EVENTS.filter((e) => e.startsAt < before).sort((a, b) =>
    b.startsAt.localeCompare(a.startsAt),
  );
}

export function newsBySource(source: NewsItem["source"] | "all"): NewsItem[] {
  const sorted = [...NEWS].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );
  return source === "all" ? sorted : sorted.filter((n) => n.source === source);
}