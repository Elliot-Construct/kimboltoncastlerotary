import { test, expect } from "@playwright/test";

/**
 * W6C homepage art-direction regression checks (brief §5, §6, §11, §14):
 * - hero overlay spans the full hero region (no rectangular panel defect);
 * - headline, eyebrow and both CTAs are present with the right labels;
 * - the Rotary network graphic renders labelled nodes, not a thin line;
 * - the bento composition places all four areas without horizontal overflow.
 */

test.describe("Homepage art direction (W6C)", () => {
  test("hero overlay covers the full hero region", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const hero = page.locator("[data-creative='hero-parallax']").first();
    await expect(hero).toBeVisible();
    const heroBox = await hero.boundingBox();
    expect(heroBox).not.toBeNull();

    // The overlay layer is the absolute inset-0 div inside the hero.
    const overlay = hero.locator("div.absolute.inset-0").first();
    await expect(overlay).toBeVisible();
    const overlayBox = await overlay.boundingBox();
    expect(overlayBox).not.toBeNull();
    // Overlay must match the hero width (full-region, not a panel).
    expect(Math.abs(overlayBox!.width - heroBox!.width)).toBeLessThan(2);
    expect(Math.abs(overlayBox!.height - heroBox!.height)).toBeLessThan(2);
  });

  test("hero headline, eyebrow and CTAs", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toContainText("Rooted in Kimbolton.");
    await expect(h1).toContainText("Reaching beyond.");
    await expect(
      page.getByText("Service above self", { exact: false }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Come and meet us" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Discover our work" }),
    ).toBeVisible();
  });

  test("Rotary network graphic shows labelled nodes", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const network = page.locator("[data-creative='rotary-network']").first();
    await expect(network).toBeVisible();
    const svg = network.locator("svg").first();
    await expect(svg).toHaveAttribute("role", "img");
    // Labels are real SVG text, comprehensible before animation.
    await expect(svg).toContainText("District 1070");
    await expect(svg).toContainText("Rotary GB&I");
    await expect(svg).toContainText("Rotary International");
  });

  test("bento areas composition has no horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    const bento = page.locator("[data-creative='bento-grid']").first();
    await expect(bento).toBeVisible();
    await expect(bento).toHaveClass(/kcrc-bento-areas/);
    // All four areas are rendered.
    for (const area of ["community", "youth", "environment", "international"]) {
      await expect(
        bento.locator(`[style*='grid-area: ${area}'], [style*='grid-area:${area}']`),
      ).toHaveCount(1);
    }
  });
});