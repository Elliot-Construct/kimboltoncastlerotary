/**
 * Site-wide constants: navigation, footer and club identity facts.
 * Grounded in PLAN.md §4 (information architecture) and §5 (club facts).
 */

export const SITE_NAME = "Kimbolton Castle Rotary Club";
export const SITE_TAGLINE = "Rooted in Kimbolton. Reaching beyond.";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://kimboltoncastlerotaryclub.org";

export const CLUB = {
  name: SITE_NAME,
  district: "Rotary in the East Midlands, District 1070",
  charity: {
    trustName: "Kimbolton Castle Rotary Club Charitable Trust",
    registeredCharityNumber: "1202957",
    note: "Trustee details and current register entries are approved for publication via the committee.",
  },
} as const;

export const EXTERNAL_LINKS = {
  countryFayre: "https://kimboltoncountryfayre.com",
  rotaryInternational: "https://www.rotary.org",
  rotaryGbI: "https://www.rotarygbi.org",
  district1070: "https://rotary-ribi.org/districts/homepage.php?DistrictNo=1070",
  districtMagazine: "https://www.rotary1070news.org/PDF_Flip/index.html",
  gbMagazine: "https://magazine.rotarygbi.org/",
} as const;

/**
 * Main navigation per the W5 brief §6: exactly four landing pages plus the
 * Contact CTA. No Home item (the logo links home), no dropdowns or mega
 * menus. Country Fayre, News, What's On and the Charitable Trust are
 * discovered through the landing pages and footer, not the primary nav.
 */
export const PRIMARY_NAV = [
  { href: "/about", label: "About Us" },
  { href: "/our-work", label: "Our Work" },
  { href: "/news-and-events", label: "News & Events" },
  { href: "/get-involved", label: "Get Involved" },
] as const;

/** Header CTA, rendered as a button beside the nav (not a nav link). */
export const CONTACT_CTA = { href: "/contact", label: "Contact" } as const;

export const FOOTER_NAV = [
  { href: "/news", label: "News & Stories" },
  { href: "/whats-on", label: "What's On" },
  { href: "/charitable-trust", label: "Our Charitable Trust" },
  { href: "/privacy", label: "Privacy" },
  { href: "/cookies", label: "Cookies" },
  { href: "/accessibility", label: "Accessibility" },
  { href: "/safeguarding", label: "Safeguarding" },
  { href: "/country-fayre", label: "Country Fayre" },
  { href: "/charitable-trust/reports", label: "Trust Reports" },
] as const;

/** Four areas of work per PLAN §4 homepage sequence item 4. */
export const AREAS_OF_WORK = [
  {
    slug: "community",
    title: "Community",
    blurb:
      "Local service, grants and practical projects that make Kimbolton and its neighbours better places to live.",
  },
  {
    slug: "youth",
    title: "Youth",
    blurb:
      "RYLA, competitions and youth development that help young people in our district discover what they can do.",
  },
  {
    slug: "environment",
    title: "Environment",
    blurb:
      "Conservation and campaigns such as End Plastic Soup, grounded in verified local work.",
  },
  {
    slug: "international",
    title: "International",
    blurb:
      "Overseas projects and humanitarian initiatives, from education in Zambia to ShelterBox responses.",
  },
] as const;

export type AreaOfWorkSlug = (typeof AREAS_OF_WORK)[number]["slug"];