import { test, expect } from "@playwright/test";
import { SitePage } from "../fixtures/pages";

/**
 * Journey 8 — Pixel 5 mobile: no horizontal overflow on / and /news, and
 * the mobile menu opens (journey 1's mobile half). Runs only in the
 * mobile-pixel5 project via the @mobile tag.
 */

test.describe("Mobile @mobile", () => {
  test("@mobile home page has no horizontal overflow", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(
      overflow.scrollWidth,
      `horizontal overflow: scrollWidth ${overflow.scrollWidth} > clientWidth ${overflow.clientWidth}`,
    ).toBeLessThanOrEqual(overflow.clientWidth + 1);
  });

  test("@mobile news page has no horizontal overflow", async ({ page }) => {
    await page.goto("/news");
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(
      overflow.scrollWidth,
      `horizontal overflow: scrollWidth ${overflow.scrollWidth} > clientWidth ${overflow.clientWidth}`,
    ).toBeLessThanOrEqual(overflow.clientWidth + 1);
  });

  test("@mobile menu opens and lists navigation", async ({ page }) => {
    const site = new SitePage(page);
    await site.goto("/");
    const top = await page.locator("main").evaluate((el) => el.getBoundingClientRect().top);
    await site.openMobileMenu();
    expect(await page.locator("main").evaluate((el) => el.getBoundingClientRect().top)).toBe(top);
    await expect(site.mobileNav).toBeVisible();
    await expect(
      site.mobileNav.getByRole("link", { name: "About Us" }),
    ).toBeVisible();
    await expect(
      site.mobileNav.getByRole("link", { name: "News & Events" }),
    ).toBeVisible();
    // Toggle state is exposed for assistive tech.
    await expect(site.mobileMenuButton).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(site.mobileMenuButton).toBeFocused();
    await expect(site.mobileNav).toBeHidden();
  });
});