import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/site";

/**
 * /sitemap.xml (PLAN §4 P0, W3 code-review M7): public routes only.
 * News/calendar detail pages are excluded — imported material must not
 * create duplicate indexable pages (PLAN §6), and club pages are static.
 */
export default function sitemap(): MetadataRoute.Sitemap {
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
  return routes.map((route) => ({
    url: siteUrl(route),
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.6,
  }));
}