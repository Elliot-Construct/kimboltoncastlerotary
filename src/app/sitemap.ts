import type { MetadataRoute } from "next";

import { getPublishedNews, getPublishedProjects } from "@/lib/content/access";
import { siteUrl } from "@/lib/site";

/**
 * /sitemap.xml (PLAN §4 P0, W3 code-review M7): public routes only.
 *
 * W5E §12.3/§12.6: published CMS detail routes (news articles, project
 * pages) are included at their canonical URLs; unpublished content is
 * absent by construction. Imported external material still never creates
 * duplicate indexable pages (PLAN §6). Degrades to the static route list
 * when the CMS is unreachable.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = [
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

  const [news, projects] = await Promise.all([
    getPublishedNews({ limit: 200 }),
    getPublishedProjects({ limit: 200 }),
  ]);
  const dynamic = [
    ...news.map((n) => `/news/${n.slug}`),
    ...projects.map((p) => `/our-work/${p.category}/${p.slug}`),
  ];

  return [...routes, ...dynamic].map((route) => ({
    url: siteUrl(route),
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.6,
  }));
}