import { test, expect } from "@playwright/test";
import { ContactFormPage } from "../fixtures/pages";

/**
 * Journey 4 — forms: contact submit succeeds, invalid email produces an
 * accessible error summary, and rapid resubmission hits the rate limit.
 *
 * Rate limiting is in-memory, 5 submissions / 10 min per form+IP key
 * (src/lib/forms/rate-limit.ts), shared by every test in this file, so the
 * rate-limit test submits enough times to exceed the cap regardless of
 * ordering and asserts at least one limited response.
 */

test.describe("Contact form", () => {
  let form: ContactFormPage;
  // Rate limit is in-memory per client IP on the server and workers share
  // one bucket per IP; give every test a unique X-Forwarded-For.
  let ipSeq = 200;

  test.beforeEach(async ({ page, request }, testInfo) => {
    form = new ContactFormPage(page);
    // Clear in-memory rate buckets (the server keeps them across runs).
    await request.post("http://localhost:3000/api/dev/reset-rate-limit");
    // fullyParallel runs same-file tests across workers; workerIndex keeps
    // the synthetic IPs distinct per worker, ipSeq per test within a worker.
    await page.context().setExtraHTTPHeaders({
      "x-forwarded-for": `203.0.113.${testInfo.workerIndex + 1}.${++ipSeq}`,
    });
    await form.goto();
  });

  test("valid submit shows a success message", async ({ page }) => {
    await form.fill(true);
    await form.submit();
    await expect(form.statusRegion).toContainText(
      "Thank you — your message has been sent",
    );
  });

  test("invalid email shows an accessible error summary", async ({ page }) => {
    await form.fill(false);
    await form.submit();
    await expect(form.alertRegion).toContainText(
      "Please enter a valid email address.",
    );
    // Error summary links to the invalid field, which is marked aria-invalid.
    await expect(
      form.alertRegion.getByRole("link", {
        name: "Please enter a valid email address.",
      }),
    ).toHaveAttribute("href", "#field-email");
    await expect(form.emailInput).toHaveAttribute("aria-invalid", "true");
  });

  test("rapid resubmission is rate limited", async ({ page }) => {
    let limited = 0;
    for (let i = 0; i < 7; i++) {
      await form.fill(true);
      await form.submit();
      const alert = form.alertRegion;
      if (await alert.count()) {
        const text = await alert.first().textContent();
        if (text?.includes("Too many submissions")) limited++;
      }
    }
    expect(
      limited,
      "expected at least one rate-limited submission out of 7",
    ).toBeGreaterThanOrEqual(1);
  });
});