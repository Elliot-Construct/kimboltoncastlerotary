import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/site";

/**
 * /robots.txt (PLAN §4 P0, W3 code-review M7): public routes crawlable,
 * admin and API excluded, sitemap advertised.
 */
export default function robots(): MetadataRoute.Robots {
  if (process.env.PREVIEW_DEPLOYMENT === "1") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/"],
      },
    ],
    sitemap: siteUrl("/sitemap.xml"),
  };
}