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

/**
 * Editorial article image (W6 brief §9): feature or supporting photograph
 * with caption and credit. Only images with publication permission are
 * referenced here (see docs/source-registry.md).
 */
export interface ArticleImage {
  portrait?: boolean;
  src: string;
  alt: string;
  caption?: string;
  credit?: string;
}

/** Structured editorial section: optional heading + paragraphs. */
export interface ArticleSection {
  heading?: string;
  paragraphs: string[];
}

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
  /** Author or attribution line, e.g. the source article's author. */
  author?: string;
  /** Structured body for substantial articles (W6 brief §9.2). */
  sections?: ArticleSection[];
  /** Feature photograph with caption/credit. */
  image?: ArticleImage;
  /** Key dates, e.g. "21–28 August 2027". */
  dates?: string;
  /** Opportunities to participate (W6 brief §9.2). */
  participation?: string[];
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
  /** Article body paragraphs for first-party stories (W6 brief §9.1). */
  body?: string[];
  /** Feature photograph with caption/credit. */
  image?: ArticleImage;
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
      "Leadership development for young people in District 1070, sponsored in full by the club at Grafham Water Centre.",
    body: [
      "Kimbolton Castle Rotary Club is actively seeking nominations for young people to take part in the Rotary Young Leadership Award week at Grafham Water Centre in August 2027.",
      "The week is for young people aged 18 to 26 from a very wide range of backgrounds and with very different personalities. The 2027 RYLA will be held 21 to 28 August 2027. The successful candidate(s) will be sponsored by Kimbolton Castle Rotary Club, who will pay the full course fee.",
      "If you are potentially interested in RYLA 2027, please make first contact with Eric Joyce at kimboltoncastlerotaryclub@gmail.com.",
    ],
    status: "active",
    featured: true,
    dates: "21–28 August 2027",
    image: {
      src: "/images/rotary/ryla-picture-panel.jpg",
      alt: "RYLA course attendees on a panel activity at Grafham Water Centre",
      caption: "RYLA course attendees learning the basics of dinghy sailing",
      credit: "Kimbolton Country Fayre website",
    },
    participation: [
      "Nominations are open now for young people aged 18 to 26; the club sponsors the successful candidate in full.",
      "First contact: Eric Joyce, kimboltoncastlerotaryclub@gmail.com.",
    ],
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
      "The club's lead role as District 1070 Ambassador club for End Plastic Soup: removing discarded plastic from our environment and curtailing single-use plastics.",
    body: [
      "Kimbolton Castle Rotary Club is the District 1070 Ambassador club for the Rotary movement 'End Plastic Soup', charged with removing discarded plastic from our natural environment and curtailing or preferably stopping the unnecessary use and disposal of single-use plastics in its events and everyday lives.",
    ],
    sections: [
      {
        heading: "Why it matters",
        paragraphs: [
          "Plastic is, at the end of the day, a highly toxic material that has infiltrated every aspect of our daily lives. The goal above all others should be to stop manufacturing so much of it, eliminating unnecessary plastics like the single-use variety. The challenge is that plastic remains absurdly cheap to produce, and its many detrimental external costs are still, to many, acceptable.",
          "The largest source of micro and nano plastics is the fragmentation of larger items in the environment. Action to address the UN declared plastics crisis must therefore include a reduction in the production of a wider range of plastic products, rather than just those containing microplastics.",
          "Without action, plastic production could triple by 2060. Yet on conclusion of the Ottawa talks in April, where 180 nations debated the content of the global plastic pollution treaty — with text containing more than 60 references to microplastics — some nations seem set on a path to increase production rather than reduce it. New material processes, such as biodegradable plastics with heat-resistant bacterial spores that activate on disposal in an organic environment, may offer benefits in specific circumstances but will not solve plastic pollution.",
          "A global plastic treaty will only work if it caps production, and production is linked to demand. Recycling is better than landfill or incineration, but it is also bad for the environment: every time plastic is recycled it degrades and cannot be recycled more than a few times. A study published in May 2024 found that a single plastic recycling facility, even with filters, might emit 3 million pounds by weight of microplastic a year in its wastewater, which flows into the environment. So we just need to stop.",
        ],
      },
      {
        heading: "What the club is doing",
        paragraphs: [
          "Many in the club have taken several steps to reduce single-use plastic: not buying water in plastic bottles, using refill stations, buying 5-litre containers of bodywash, conditioner and washing-up liquid instead of multiple smaller containers, and switching to glass bottles — or better, recycled glass — aluminium and recycled board containers where easily available alternatives exist.",
          "Three things may drive a step change in personal action. First, nobody likes being greenwashed: when Waitrose installed a single recycling bin about the size of a dustbin for all its customers, with a slot that only takes a few pieces at a time, the author wrote to them on multiple occasions and now leaves a bag of film next to their container when he has enough. Second, increasing evidence links nanoplastics to an increased incidence of strokes and heart attacks; they have been found in plaque lining arteries, and inhaled nanoplastics can cross membranes into the blood supply. A UNEP report found that of the 13,000 known chemicals associated with plastics and their production, at least 3,200 have one or more hazardous properties of concern; ten groups are of major concern, such as 'forever chemicals'. Endocrine-disrupting chemicals short-circuit the hormone system even in very low doses, leading to obesity, cancer and other diseases — and microplastics have now been found in human testicles. Third, and probably most impactfully, taxes — though with the electoral system as it is, no UK Government is likely to risk such a move until the expected astronomic health costs hit.",
          "The Kimbolton Country Fayre committee has moved from asking participants to move away from single-use plastic to running the event single-use-plastic-free: stall holders and caterers must swap out their single-use plastic items, reusable cable ties are advocated, drinks are no longer sold in plastic bottles, and ice cream vendors use wooden spoons.",
        ],
      },
      {
        heading: "Getting involved",
        paragraphs: [
          "As a club, members engage in litter picks in Kimbolton and surrounding villages and, via the Young Environmentalist competition, encourage young people to engage with environmental issues. Next personal steps might be refusing plastic clothes bags at dry cleaners, asking a supermarket to unwrap cling-filmed cheese into another container, and writing to supermarkets and other suppliers. The author closed his account with a print supplier because of their use of bubble wrap, and in Stuttgart found cherry tomatoes in purely cardboard containers and sent the local supermarkets the picture. We can all do our bit.",
        ],
      },
    ],
    status: "active",
    featured: true,
    location: "Local waterways",
    author: "Chris Davies, Club Environment Lead",
    participation: [
      "Join a litter pick in Kimbolton or the surrounding villages — no experience needed.",
      "Enter the Young Environmentalist competition and bring an environmental idea to the club.",
      "Swap your own single-use plastics: refills, 5-litre containers, glass and recycled alternatives.",
    ],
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
      "The club's quiz team crowned district champions — a closely fought final at Peterborough Milton Golf Club on 9 April 2025.",
    source: "club",
    sourceLabel: "Kimbolton Castle Rotary Club",
    publishedAt: "2025-04-09",
    topic: "Club life",
    body: [
      "In April 2025 the club's team achieved success by winning the highly competitive Rotary District Quiz. The shield was presented at the culmination of a closely fought final at Peterborough Milton Golf Club on 9 April 2025. KCRC President 2024–2025 Bryony Doughty held the shield, joined by the quiz organiser.",
      "The Kimbolton Castle team comprised Alison Newell, Bryony Doughty, Natalie Doughty and Eric Joyce.",
    ],
    image: {
      src: "/images/rotary/quiz-team-2025.jpg",
      alt: "Five smiling quiz team members stand in a community hall, the central member holding a large wooden shield-style award plaque",
      caption: "District Quiz champions with President Bryony Doughty and the shield",
      credit: "KCRC archive",
    },
  },
  {
    slug: "alex-tudor-charter-night",
    title: "Alex Tudor charter night",
    summary:
      "England cricketer Alex Tudor captivated an audience of 48 Rotarians and guests at the club's Charter Night at Kimbolton Castle on 28 May 2026.",
    source: "club",
    sourceLabel: "Kimbolton Castle Rotary Club",
    publishedAt: "2026-05-28",
    topic: "Club life",
    body: [
      "In addition to its fundraising activities, Kimbolton Castle Rotary Club has a vibrant social life. A highlight of the Rotary year is the Charter Night Dinner, effectively the club's birthday party.",
      "England cricketer Alex Tudor gave a fascinating talk to the club's Charter Night at Kimbolton Castle on 28 May 2026. The audience of 48 Rotarians and guests was captivated by Alex Tudor's life and career highlights.",
      "The charter night is a rare opportunity to wear black tie or posh frocks; otherwise the club's Rotary dress code is distinctly casual.",
    ],
    image: {
      src: "/images/rotary/alex-tudor-28-may-2026.jpg",
      portrait: true,
      alt: "Alex Tudor speaking at the club's Charter Night in the state rooms of Kimbolton Castle",
      caption: "Alex Tudor at the Charter Night, Kimbolton Castle, 28 May 2026",
      credit: "KCRC archive",
    },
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
    startsAt: "2026-12-17",
    venue:
      "Thursday evenings, alternating: The Snooty Tavern, Great Staughton / Grafham Water Sailing Club, Perry",
    description:
      "The club meets on Thursday evenings at two alternative venues: The Snooty Tavern in Great Staughton and Grafham Water Sailing Club in Perry. Visitors are welcome without cost or obligation — please contact the club beforehand so someone can meet you and confirm the venue for that week.",
    category: "meeting",
    accessibility: "Ground-floor venues; access details confirmed with the club before your visit.",
  },
  {
    slug: "country-fayre-2027",
    title: "Country Fayre & Classic Car Show",
    startsAt: "2027-07-11",
    venue: "Kimbolton Castle grounds (Kimbolton School)",
    description:
      "The annual Country Fayre, organised by Kimbolton Castle Rotary Club Charitable Trust (Registered Charity No 1202957). Bedford Castle Rotary Club provides volunteers, as do other clubs, and organises the raffle. Sporting Bears Motor Club provides the classic car element and receives a proportion of net proceeds for their children's charities. Official tickets and information at kimboltoncountryfayre.com.",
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