import type { MetadataRoute } from "next";

import { getPublishedNews, getPublishedProjects, getPublicEvents } from "@/lib/content/access";
import { siteUrl } from "@/lib/site";

/**
 * /sitemap.xml (PLAN §4 P0, W3 code-review M7): public routes plus
 * first-party detail pages (club news articles, project pages, public
 * events). Imported/external material must not create duplicate indexable
 * pages (PLAN §6), so only club-source news items are included.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [news, projects, events] = await Promise.all([
    getPublishedNews(),
    getPublishedProjects(),
    getPublicEvents(),
  ]);

  const staticRoutes = [
    "",
    "/about",
    "/about/rotary",
    "/about/meetings",
    "/about/people",
    "/our-work",
    "/our-work/community",
    "/our-work/youth",
    "/our-work/environment",
    "/our-work/international",
    "/our-work/impact",
    "/news-and-events",
    "/whats-on",
    "/news",
    "/get-involved",
    "/get-involved/join",
    "/get-involved/volunteer",
    "/get-involved/support",
    "/get-involved/request-support",
    "/charitable-trust",
    "/charitable-trust/reports",
    "/country-fayre",
    "/contact",
    "/privacy",
    "/cookies",
    "/accessibility",
    "/safeguarding",
  ];

  const detailRoutes = [
    // First-party news articles only (club source); external items link out.
    ...news.filter((n) => n.source === "club").map((n) => `/news/${n.slug}`),
    // Project detail pages.
    ...projects.map((p) => `/our-work/${p.category}/${p.slug}`),
    // Public event detail pages.
    ...events.map((e) => `/whats-on/${e.slug}`),
  ];

  const routes = [...staticRoutes, ...detailRoutes];
  const isDetail = (route: string) =>
    route.startsWith("/news/") ||
    (route.startsWith("/our-work/") && route.split("/").length > 3) ||
    route.startsWith("/whats-on/");
  return routes.map((route) => ({
    url: siteUrl(route),
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : isDetail(route) ? 0.7 : 0.6,
  }));
}