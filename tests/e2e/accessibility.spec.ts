import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * Journey 7 — axe accessibility audit on the four key public pages:
 * zero critical/serious violations.
 */

const ROUTES = ["/", "/news", "/whats-on", "/contact"];

for (const route of ROUTES) {
  test(`axe: ${route} has no critical/serious violations`, async ({ page }) => {
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page })
      // WCAG 2.1 AA + best-practice tags used by @axe-core/playwright defaults.
      .analyze();
    const blocking = results.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious",
    );
    expect(
      blocking.map(
        (v) =>
          `${v.id} (${v.impact}): ${v.nodes.length} node(s) — ${v.helpUrl}`,
      ),
      `axe violations on ${route}`,
    ).toEqual([]);
  });
}