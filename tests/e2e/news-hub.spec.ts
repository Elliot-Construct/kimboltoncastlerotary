import { test, expect } from "@playwright/test";
import { NewsHubPage } from "../fixtures/pages";
import { NEWS } from "@/lib/content/data";

const SEEDED_TITLES = NEWS.filter((n) => n.source === "club").map((n) => n.title);

/**
 * Journey 2 — news hub (W6E redesign): featured local story dominant,
 * supporting club stories, upcoming events preview, wider Rotary sections
 * with honest empty handling, source filtering, external attribution.
 * Assertions are membership-based, not count-based (ECC e2e skill: merged
 * listings break on exact counts).
 */

test.describe("News hub", () => {
  let news: NewsHubPage;

  test.beforeEach(async ({ page }) => {
    news = new NewsHubPage(page);
  });

  test("featured local story and seeded club stories are present", async () => {
    await news.goto();
    const results = news.cardList();
    // The featured lead story is visually dominant: a linked headline inside
    // the featured article block.
    await expect(
      results.locator("section").first().getByRole("link").first(),
    ).toBeAttached();
    for (const title of SEEDED_TITLES) {
      await expect(results).toContainText(title);
    }
  });

  test("upcoming events preview is present on the unfiltered hub", async () => {
    await news.goto();
    await expect(
      news.cardList().getByRole("heading", { name: "Coming up" }),
    ).toBeAttached();
  });

  test("source filter changes the list", async ({ page }) => {
    await news.goto();
    await news.filterLink("District 1070").click();
    await page.waitForURL("**/news?source=district");
    await expect(news.filterLink("District 1070")).toHaveAttribute(
      "aria-current",
      "true",
    );
    // District bucket content remains; club stories drop out.
    const results = news.cardList();
    await expect(results).toContainText("District 1070 magazine");
    await expect(results).not.toContainText("Alex Tudor charter night");
  });

  test("club filter shows only club stories", async ({ page }) => {
    await news.goto();
    await news.filterLink("Club").click();
    await page.waitForURL("**/news?source=club");
    const badges = news.cardList().locator("span.rounded-full");
    await expect(badges.first()).toBeVisible();
    for (const badge of await badges.all()) {
      await expect(badge).toHaveText("Club");
    }
    // No wider-Rotary sections leak into the club view.
    await expect(
      news.cardList().getByRole("heading", { name: "Rotary International" }),
    ).toHaveCount(0);
  });

  test("external items link out with attribution", async () => {
    await news.goto();
    const results = news.cardList();
    const link = results.getByRole("link", { name: /Rotary International news/ });
    await expect(link).toHaveAttribute("href", "https://www.rotary.org/");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
    await expect(results).toContainText("Source: Rotary International");
  });

  test("wider Rotary sections render with content or honest empty states", async ({
    page,
  }) => {
    await news.goto();
    const results = news.cardList();
    // Each wider-Rotary section must exist and either carry attributed
    // headlines or an honest empty state — never a bare empty area (§10.3).
    for (const name of [
      "District 1070",
      "Rotary Great Britain & Ireland",
      "Rotary International",
    ]) {
      const section = results.locator("section", {
        has: page.getByRole("heading", { name, exact: true }),
      });
      await expect(section).toBeAttached();
      await expect(section).toContainText(/↗|No approved syndicated items/);
    }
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