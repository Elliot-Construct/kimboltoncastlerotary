/**
 * Canonical site identity — the single source of truth for the public
 * domain (W3 review M1). Every absolute-URL surface (RSS, ICS, User-Agent,
 * sitemap, robots, canonical links) derives from SITE_URL here; nothing
 * else may hardcode a domain.
 */

export const SITE_NAME = "Kimbolton Castle Rotary Club";

/** Canonical public origin, no trailing slash (PLAN §7 candidate domain). */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://kimboltoncastlerotaryclub.org"
).replace(/\/+$/, "");

/** Bare hostname of SITE_URL, for UIDs, cookies and header comparisons. */
export const SITE_DOMAIN = new URL(SITE_URL).host;

/** Absolute URL for a site-relative path. */
export function siteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}