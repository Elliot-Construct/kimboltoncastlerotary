# W5 visual review

Captured 2026-12-14 by `scripts/visual-qa.mjs` (Playwright, full-page) at 390 / 768 / 1440 px.
Screenshots: `docs/design/screenshots/` (`<viewport>-<route>.png`). No credentials or private
administration data in any capture.

## Coverage

home, about, our-work, news-and-events, get-involved, project article (end-plastic-soup),
news, news article (alex-tudor), whats-on, join, charitable-trust, contact, mobile-nav (390),
desktop-nav (1440).

## Findings fixed in W5H

| Issue | Fix |
| --- | --- |
| Detail routes 404 for static-only slugs | static-registry fallback after CMS lookup in `news/[slug]`, `our-work/[category]/[slug]`, `whats-on/[slug]` |
| `/our-work` and `/news-and-events` showed only CMS items | merged static PROJECTS/NEWS, local-first, CMS wins on slug collision |
| Homepage "Latest club news" displaced club stories with E2E items | local-first merge in `src/app/(public)/page.tsx` |
| Mobile menu button 32px tap target | `size-11` in `site-header.tsx` |
| Duplicate "Other routes" heading on contact | RelatedLinks renamed "More to explore" |
| Join page select label literal `I&apos;d like to…` | entity fixed in `join/page.tsx` |

## Recorded, not fixed (minor, deferred)

- Hero caption clipped at 768px; low-contrast photo credits; footer heading case inconsistency;
  nav/Contact gap imbalance at 1440.
- E2E/test-data pollution in the dev DB (environmental, not code).

## Country Fayre navigation comparison

`countryfayre` uses a 3-column footer nav (Visit / Take part / The Fayre) with "Kimbolton Castle
Rotary Club" under The Fayre, and a simple primary bar. The new site keeps the same principle:
four primary landing links + Contact CTA, with wider-Rotary and legal links in the footer.
Discovery of subpages happens on the photographic landing pages, not in the menu.

## Gate results (post-fix)

`npm run lint` 0 errors; `npx tsc --noEmit` clean; vitest 153 passed / 3 skipped;
Playwright 69 passed / 1 skipped; `npm run build` exit 0.