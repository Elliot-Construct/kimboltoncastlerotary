import { test, expect } from "@playwright/test";
import { SitePage } from "../fixtures/pages";

/**
 * Journey 1 — navigation per the W5 brief §18.3:
 * - primary nav is exactly the four landing pages plus the Contact CTA;
 * - the logo links home;
 * - discoverability journeys reach the preserved legacy routes
 *   (/news, /whats-on, /charitable-trust, /country-fayre, project/article
 *   detail routes) from the landing pages;
 * - the mobile menu mirrors the desktop structure (@mobile tag, Pixel 5).
 * Every P0 route still loads 200.
 */

/** The four primary nav links, in order. */
const PRIMARY_NAV_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/our-work", label: "Our Work" },
  { href: "/news-and-events", label: "News & Events" },
  { href: "/get-involved", label: "Get Involved" },
];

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
  "/news-and-events",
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

test.describe("Primary navigation structure", () => {
  test("nav is exactly the four landing pages, in order", async ({ page }) => {
    const site = new SitePage(page);
    await site.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    const links = nav.getByRole("link");
    await expect(links).toHaveCount(PRIMARY_NAV_LINKS.length);
    for (const [index, item] of PRIMARY_NAV_LINKS.entries()) {
      await expect(links.nth(index)).toHaveText(item.label);
      await expect(links.nth(index)).toHaveAttribute("href", item.href);
    }
  });

  test("no Home item and no dropdowns in the primary nav", async ({ page }) => {
    const site = new SitePage(page);
    await site.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav.getByRole("link", { name: "Home", exact: true })).toHaveCount(0);
    await expect(nav.locator("details, [role='menu'], [aria-haspopup]")).toHaveCount(0);
  });

  test("Contact is a CTA button, not a nav link", async ({ page }) => {
    const site = new SitePage(page);
    await site.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav.getByRole("link", { name: "Contact" })).toHaveCount(0);
    await expect(
      page.getByRole("link", { name: "Contact", exact: true }).first(),
    ).toHaveAttribute("href", "/contact");
  });

  test("logo links to the home page", async ({ page }) => {
    const site = new SitePage(page);
    await site.goto("/about");
    const logo = page
      .getByRole("banner")
      .getByRole("link", { name: /Kimbolton Castle Rotary Club/i });
    await expect(logo).toHaveAttribute("href", "/");
    await logo.click();
    await page.waitForURL(/\/$/);
  });

  test("active page is marked with aria-current and a visible indicator", async ({
    page,
  }) => {
    const site = new SitePage(page);
    await site.goto("/our-work");
    const active = page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "Our Work" });
    await expect(active).toHaveAttribute("aria-current", "page");
    // Non-colour affordance: underline decoration present.
    await expect(active).toHaveClass(/underline/);
    const inactive = page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "About Us" });
    await expect(inactive).not.toHaveAttribute("aria-current", "page");
  });
});

test.describe("Discoverability journeys", () => {
  test("Our Work landing reaches the four area pages and a project detail", async ({
    page,
  }) => {
    const site = new SitePage(page);
    await site.goto("/our-work");
    for (const area of ["Community", "Youth", "Environment", "International"]) {
      await expect(
        page
          .getByRole("link", { name: new RegExp(area, "i") })
          .first(),
      ).toBeVisible();
    }
    await page
      .getByRole("link", { name: /River Kym wildlife pond/i })
      .first()
      .click();
    await page.waitForURL(/\/our-work\/community\/river-kym-wildlife-pond/);
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toBeVisible();
  });

  test("News & Events landing reaches /news, /whats-on and an article", async ({
    page,
  }) => {
    const site = new SitePage(page);
    await site.goto("/news-and-events");
    // Exact name: the PhotoTile's caption also contains "District Quiz
    // champions", so only the article link matches exactly.
    await page
      .getByRole("link", { name: "District quiz champions", exact: true })
      .first()
      .click();
    await page.waitForURL(/\/news\/district-quiz-champions/);
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toBeVisible();
    await page.goBack();
    await page.getByRole("link", { name: /What's On/i }).first().click();
    await page.waitForURL(/\/whats-on/);
  });

  test("Get Involved landing reaches join, volunteer, support and request-support", async ({
    page,
  }) => {
    const site = new SitePage(page);
    await site.goto("/get-involved");
    for (const label of [
      /Become a member/i,
      /Volunteer/i,
      /Support our work/i,
      /Request support/i,
    ]) {
      await expect(page.getByRole("link", { name: label }).first()).toBeVisible();
    }
  });

  test("About landing reaches rotary, people and meetings pages", async ({
    page,
  }) => {
    const site = new SitePage(page);
    await site.goto("/about");
    for (const label of [/What is Rotary\?/i, /Our people/i, /Meetings and visits/i]) {
      await expect(page.getByRole("link", { name: label }).first()).toBeVisible();
    }
  });

  test("footer preserves the legacy routes removed from the nav", async ({
    page,
  }) => {
    const site = new SitePage(page);
    await site.goto("/");
    const footer = page.getByRole("contentinfo");
    for (const label of [
      "News & Stories",
      "What's On",
      "Our Charitable Trust",
      "Country Fayre",
    ]) {
      await expect(footer.getByRole("link", { name: label }).first()).toBeVisible();
    }
  });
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

test.describe("Mobile navigation @mobile", () => {
  test("mobile menu mirrors the desktop structure", async ({ page }) => {
    const site = new SitePage(page);
    await site.goto("/");
    await site.openMobileMenu();
    await expect(site.mobileNav).toBeVisible();
    const links = site.mobileNav.getByRole("link");
    // Four nav links + the Contact CTA link, in order.
    await expect(links).toHaveCount(PRIMARY_NAV_LINKS.length + 1);
    for (const [index, item] of PRIMARY_NAV_LINKS.entries()) {
      await expect(links.nth(index)).toHaveText(item.label);
      await expect(links.nth(index)).toHaveAttribute("href", item.href);
    }
    await expect(links.nth(PRIMARY_NAV_LINKS.length)).toHaveAttribute(
      "href",
      "/contact",
    );
    await expect(site.mobileMenuButton).toHaveAttribute("aria-expanded", "true");
  });

  test("mobile menu marks the active page and closes on navigation", async ({
    page,
  }) => {
    const site = new SitePage(page);
    await site.goto("/about");
    await site.openMobileMenu();
    await expect(
      site.mobileNav.getByRole("link", { name: "About Us" }),
    ).toHaveAttribute("aria-current", "page");
    await site.mobileNav.getByRole("link", { name: "Our Work" }).click();
    await page.waitForURL(/\/our-work/);
    await expect(site.mobileNav).toBeHidden();
  });
});

test("unknown route has a friendly branded 404", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "This page has wandered off" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to homepage" })).toBeVisible();
});
