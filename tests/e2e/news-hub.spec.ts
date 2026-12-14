import { test, expect } from "@playwright/test";
import { NewsHubPage } from "../fixtures/pages";

/**
 * Journey 2 — news hub: source filters change the list, local (club) items
 * come first, external items link out with attribution.
 */

test.describe("News hub", () => {
  let news: NewsHubPage;

  test.beforeEach(async ({ page }) => {
    news = new NewsHubPage(page);
  });

  test("shows all six seeded stories", async ({ page }) => {
    await news.goto();
    // Each NewsCard renders exactly one <time> element.
    await expect(news.cardList().locator("time")).toHaveCount(6);
  });

  test("source filter changes the list", async ({ page }) => {
    await news.goto();
    await news.filterLink("District 1070").click();
    await page.waitForURL("**/news?source=district");
    await expect(news.filterLink("District 1070")).toHaveAttribute(
      "aria-current",
      "true",
    );
    // Only the single district item remains.
    await expect(news.cardList().locator("time")).toHaveCount(1);
    await expect(news.cardList()).toContainText("District 1070 magazine");
  });

  test("club filter shows only club stories", async ({ page }) => {
    await news.goto();
    await news.filterLink("Club").click();
    await page.waitForURL("**/news?source=club");
    const badges = news.cardList().locator("span.rounded-full");
    await expect(badges).toHaveCount(3);
    for (const badge of await badges.all()) {
      await expect(badge).toHaveText("Club");
    }
  });

  test("external items link out with attribution", async ({ page }) => {
    await news.goto();
    const card = news.cardList().filter({ hasText: "Rotary International news" });
    const link = card.getByRole("link").first();
    await expect(link).toHaveAttribute("href", "https://www.rotary.org/");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
    await expect(card).toContainText("Source: Rotary International");
  });

  test("local items come first on the home page news section", async ({
    page,
  }) => {
    await page.goto("/");
    const section = page.getByRole("region", { name: /News & Stories/i })
      .or(page.locator("section[aria-labelledby='news-heading']"));
    const firstGrid = section.locator("div.grid").first();
    const firstBadge = firstGrid.locator("span.rounded-full").first();
    await expect(firstBadge).toHaveText("Club");
    // Wider headlines sit below a dedicated heading.
    await expect(section.getByRole("heading", { name: "Beyond the club" })).toBeAttached();
  });
});