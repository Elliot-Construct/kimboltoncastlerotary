import { test, expect } from "@playwright/test";
import { SitePage } from "../fixtures/pages";

/**
 * Journey 1 — navigation: every P0 route from PLAN §4 loads 200, the skip
 * link is present, and the mobile menu opens (mobile menu checked in
 * mobile.spec.ts on the Pixel 5 project).
 */

/** Static + representative dynamic P0 routes from the PLAN §4 table. */
const P0_ROUTES: string[] = [
  "/",
  "/about",
  "/about/rotary",
  "/about/people",
  "/about/meetings",
  "/our-work",
  "/our-work/community",
  "/our-work/youth",
  "/our-work/environment",
  "/our-work/international",
  "/our-work/impact",
  "/country-fayre",
  "/whats-on",
  "/news",
  "/get-involved",
  "/get-involved/join",
  "/get-involved/volunteer",
  "/get-involved/support",
  "/get-involved/request-support",
  "/charitable-trust",
  "/charitable-trust/reports",
  "/contact",
  "/privacy",
  "/cookies",
  "/accessibility",
  "/safeguarding",
  "/admin",
  "/rss.xml",
  "/feeds/events.ics",
  "/sitemap.xml",
  "/robots.txt",
  // Dynamic routes with seeded/known slugs.
  "/news/district-quiz-champions",
  "/whats-on/weekly-meeting",
  "/our-work/community/river-kym-wildlife-pond",
];

test.describe("P0 routes load", () => {
  for (const route of P0_ROUTES) {
    test(`${route} responds 200`, async ({ request }) => {
      const response = await request.get(route, { maxRedirects: 5 });
      expect(response.status(), `${route} returned ${response.status()}`).toBe(200);
    });
  }
});

test.describe("Skip link", () => {
  test("home page exposes a skip link targeting #main", async ({ page }) => {
    const site = new SitePage(page);
    await site.goto("/");
    await expect(site.skipLink).toHaveAttribute("href", "#main");
    await expect(site.main).toBeAttached();
  });

  test("skip link is present on inner pages too", async ({ page }) => {
    const site = new SitePage(page);
    await site.goto("/news");
    await expect(site.skipLink).toBeAttached();
    await expect(site.main).toBeAttached();
  });
});