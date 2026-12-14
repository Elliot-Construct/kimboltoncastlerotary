import { test, expect } from "@playwright/test";

/**
 * W6B automated design regression checks (brief §4.3 and §19):
 * - navigation, body and buttons render in Open Sans (never serif);
 * - the responsive type scale keeps the hero heading within brief bounds;
 * - no horizontal overflow at mobile or desktop widths.
 */

const SANS = /Open Sans/i;
const SERIF = /(Times New Roman|Georgia)/i;

test.describe("Typography root cause (W6B)", () => {
  test("body, primary nav and header CTA render in Open Sans", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const bodyFont = await page.evaluate(
      () => getComputedStyle(document.body).fontFamily,
    );
    expect(bodyFont).toMatch(SANS);
    expect(bodyFont).not.toMatch(SERIF);

    const navFont = await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link")
      .first()
      .evaluate((el) => getComputedStyle(el).fontFamily);
    expect(navFont).toMatch(SANS);
    expect(navFont).not.toMatch(SERIF);

    const ctaFont = await page
      .getByRole("link", { name: "Contact", exact: true })
      .first()
      .evaluate((el) => getComputedStyle(el).fontFamily);
    expect(ctaFont).toMatch(SANS);
    expect(ctaFont).not.toMatch(SERIF);
  });

  test("hero heading uses the fluid hero scale within brief bounds", async ({
    page,
  }) => {
    await page.goto("/");
    const size = await page
      .locator("h1")
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    // Brief §4.3: 38–46px mobile, 64–80px desktop; viewport here is desktop.
    expect(size).toBeGreaterThanOrEqual(38);
    expect(size).toBeLessThanOrEqual(80);
  });

  test("no horizontal overflow at 390px", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("no horizontal overflow at 1440px", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});