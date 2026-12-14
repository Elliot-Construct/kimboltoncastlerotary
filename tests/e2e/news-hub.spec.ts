import { test, expect } from "@playwright/test";
import { NewsHubPage } from "../fixtures/pages";
import { NEWS } from "@/lib/content/data";

const SEEDED_TITLES = NEWS.filter((n) => n.source === "club").map((n) => n.title);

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
    // The hub merges static, CMS and feed items; the seeded six must all be
    // present rather than the list being an exact count.
    await expect(news.cardList().locator("time")).not.toHaveCount(0);
    for (const title of SEEDED_TITLES) {
      await expect(news.cardList()).toContainText(title);
    }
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
    await expect(badges.first()).toBeVisible();
    expect(await badges.count()).toBeGreaterThanOrEqual(3);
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
    const section = page
      .getByRole("region", { name: /What's on/i })
      .or(page.locator("section[aria-labelledby='events-heading']"));
    // Latest club news sits under its own heading, linked club-first.
    await expect(
      section.getByRole("heading", { name: "Latest club news" }),
    ).toBeAttached();
    const firstLink = section
      .getByRole("heading", { name: "Latest club news" })
      .locator("xpath=following-sibling::ul[1]/li[1]//a");
    await expect(firstLink).toHaveAttribute("href", /^\/news\//);
  });
});