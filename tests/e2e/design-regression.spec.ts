import { test, expect } from "@playwright/test";

const ROUTES = [
  "/", "/about", "/our-work", "/news-and-events", "/get-involved",
  "/contact", "/news", "/whats-on", "/charitable-trust",
  "/our-work/environment/end-plastic-soup", "/news/alex-tudor-charter-night",
];

test.describe("W6 §19 design regression", () => {
  for (const route of ROUTES) {
    test(`no broken images on ${route}`, async ({ page }) => {
      await page.goto(route);
      const broken = await page.$$eval("img", async (imgs) => {
        for (const img of imgs) img.loading = "eager";
        await Promise.allSettled(imgs.map((img) => img.decode()));
        return imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src);
      },
      );
      expect(broken, `broken images: ${broken.join(", ")}`).toHaveLength(0);
    });

    test(`no horizontal overflow on ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(route);
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(over).toBeLessThanOrEqual(1);
    });
  }

  test("no dev indicators in production", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("next-logo")).toHaveCount(0);
  });

  test("CTAs resolve", async ({ page }) => {
    await page.goto("/");
    for (const href of ["/about/meetings", "/our-work"]) {
      const res = await page.request.get(href);
      expect(res.status()).toBe(200);
    }
  });

  test("reduced motion keeps hero visible", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".kcrc-hero-enter-image")).toHaveCSS("animation-name", "none");
  });
});

test("gallery controls show progress and stop at the ends", async ({ page }) => {
  await page.goto("/");
  const gallery = page.getByRole("group", { name: "Club life photographs" });
  const previous = gallery.getByRole("button", { name: "Previous slide" });
  const next = gallery.getByRole("button", { name: "Next slide" });
  await expect(next).toBeEnabled();
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(previous).toBeEnabled();
  await previous.click();
  await expect(previous).toBeDisabled();
});
