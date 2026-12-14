import { type Locator, type Page } from "@playwright/test";

/**
 * Page objects for the public site (POM per ECC e2e-testing skill).
 * Selectors are grounded in the actual markup:
 * - skip link: src/app/layout.tsx ("Skip to main content" -> #main)
 * - mobile menu: src/components/sections/site-header.tsx (#mobile-nav)
 * - news filters: src/app/(public)/news/page.tsx (nav[aria-label="Filter by source"])
 * - calendar filters: src/app/(public)/whats-on/page.tsx (#filter-view)
 * - enquiry form: src/components/sections/enquiry-form.tsx (role=alert/status)
 */

export class SitePage {
  readonly page: Page;
  readonly skipLink: Locator;
  readonly main: Locator;
  readonly mobileMenuButton: Locator;
  readonly mobileNav: Locator;

  constructor(page: Page) {
    this.page = page;
    this.skipLink = page.getByRole("link", { name: "Skip to main content" });
    this.main = page.locator("main#main");
    this.mobileMenuButton = page.getByRole("button", { name: /menu/i });
    this.mobileNav = page.locator("#mobile-nav");
  }

  async goto(path = "/") {
    await this.page.goto(path);
  }

  /** Opens the mobile menu and waits for the panel to be visible. */
  async openMobileMenu() {
    await this.mobileMenuButton.click();
    await this.mobileNav.waitFor({ state: "visible" });
  }
}

export class NewsHubPage {
  readonly page: Page;
  readonly filterNav: Locator;
  readonly cards: Locator;

  constructor(page: Page) {
    this.page = page;
    this.filterNav = page.getByRole("navigation", { name: "Filter by source" });
    this.cards = page.locator("div.grid > a, div.grid article, div.grid [data-card]");
  }

  async goto(source?: string) {
    await this.page.goto(source ? `/news?source=${source}` : "/news");
  }

  filterLink(label: string): Locator {
    return this.filterNav.getByRole("link", { name: label, exact: true });
  }

  /** News cards are Card components inside the results grid. */
  cardList(): Locator {
    return this.page
      .getByRole("navigation", { name: "Filter by source" })
      .locator("xpath=following-sibling::div[1]");
  }
}

export class CalendarPage {
  readonly page: Page;
  readonly viewSelect: Locator;
  readonly categorySelect: Locator;
  readonly applyButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.viewSelect = page.locator("#filter-view");
    this.categorySelect = page.locator("#filter-category");
    this.applyButton = page.getByRole("button", { name: "Apply" });
  }

  async goto(view?: string) {
    await this.page.goto(view ? `/whats-on?view=${view}` : "/whats-on");
  }
}

export class ContactFormPage {
  readonly page: Page;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly messageInput: Locator;
  readonly submitButton: Locator;
  readonly alertRegion: Locator;
  readonly statusRegion: Locator;

  constructor(page: Page) {
    this.page = page;
    this.nameInput = page.locator("#field-name");
    this.emailInput = page.locator("#field-email");
    this.messageInput = page.locator("#field-message");
    this.submitButton = page.getByRole("button", { name: /send message/i });
    // Scope to the enquiry form: Next's route announcer also uses role=alert
    // outside the form, and the success status renders inside it.
    const form = page.locator("form:has(#field-email)");
    this.alertRegion = form.getByRole("alert");
    this.statusRegion = form.getByRole("status");
  }

  async goto() {
    await this.page.goto("/contact");
  }

  async fill(valid = true) {
    await this.nameInput.fill("E2E Tester");
    await this.emailInput.fill(valid ? "e2e@example.com" : "not-an-email");
    await this.messageInput.fill("This is an automated end-to-end test message.");
  }

  /** Clicks submit and waits for the action to settle (button re-enabled). */
  async submit(): Promise<void> {
    await this.submitButton.click();
    await this.page
      .waitForFunction(
        () => {
          const btn = document.querySelector<HTMLButtonElement>(
            "form button[type=submit]",
          );
          return !!btn && !btn.disabled;
        },
        undefined,
        { timeout: 20_000 },
      )
      .catch(() => {
        // Button may have been removed if the form re-rendered; tolerate.
      });
  }
}

/** Payload admin helpers (src/payload collections: News). */
export class AdminPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async login(email: string, password: string) {
    await this.page.goto("/admin");
    await this.page.getByLabel(/email/i).fill(email);
    await this.page.getByLabel(/password/i).fill(password);
    await this.page.getByRole("button", { name: /login|sign in/i }).click();
    await this.page.waitForURL(/\/admin/, { timeout: 30_000 });
  }
}