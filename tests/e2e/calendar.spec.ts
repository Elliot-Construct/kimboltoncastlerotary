import { test, expect } from "@playwright/test";
import { CalendarPage } from "../fixtures/pages";

/**
 * Journey 3 — calendar: upcoming vs past views, cancelled events shown as
 * cancelled, ICS download link present.
 */

test.describe("What's On calendar", () => {
  let calendar: CalendarPage;

  test.beforeEach(async ({ page }) => {
    calendar = new CalendarPage(page);
  });

  test("upcoming view lists future events", async ({ page }) => {
    await calendar.goto(); // default view=upcoming
    await expect(
      page.getByRole("link", { name: "Weekly club meeting" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Country Fayre & Classic Car Show" }),
    ).toBeVisible();
  });

  test("past view separates past events from upcoming", async ({ page }) => {
    await calendar.goto("past");
    // All seeded events start on/after 2026-12-17, so the past view is empty.
    await expect(page.getByText("No events match these filters.")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Weekly club meeting" }),
    ).toHaveCount(0);
  });

  test("category filter narrows the upcoming list", async ({ page }) => {
    await calendar.goto();
    await calendar.categorySelect.selectOption("fundraiser");
    await calendar.applyButton.click();
    await page.waitForURL("**/whats-on?*category=fundraiser*");
    await expect(
      page.getByRole("link", { name: "Country Fayre & Classic Car Show" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Weekly club meeting" }),
    ).toHaveCount(0);
  });

  test("ICS download link is present", async ({ page }) => {
    await calendar.goto();
    await expect(
      page.getByRole("link", { name: /calendar feed/i }),
    ).toHaveAttribute("href", "/feeds/events.ics");
    await expect(
      page.getByRole("link", { name: /RSS feed/i }),
    ).toHaveAttribute("href", "/rss.xml");
  });

  test.fixme(
    "cancelled event renders as cancelled",
    // App/data gap: the seeded EVENTS array (src/lib/content/data.ts:283)
    // contains no cancelled events, so EventCard's cancelled branch
    // (src/components/sections/cards.tsx:88-90) is unreachable from the UI.
    // Re-enable once a cancelled event exists in the calendar data.
    async ({ page }) => {
      await calendar.goto();
      await expect(page.getByText("Cancelled").first()).toBeVisible();
    },
  );
});