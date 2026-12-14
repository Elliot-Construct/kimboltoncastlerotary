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
## W6C — homepage art direction (2026-12-14)

Scope: hero, bento recomposition, impact, Country Fayre feature, Rotary
network graphic, club life + membership (brief §5, §6, §8.3, §11, §14, §16, §23).

Changes:

- **Hero (§5)**: full-region overlay architecture — image layer, full-width
  directional gradient (`HeroParallax` new `overlay` prop), constrained
  foreground. Headline "Rooted in Kimbolton. / Reaching beyond." on two
  controlled lines, eyebrow "SERVICE ABOVE SELF", gold primary CTA "Come and
  meet us" + outlined "Discover our work". Hero photo switched to
  `fayre-volunteers.jpg` (2048×1220, club identity; previous default was
  637×283 and read as a Fayre ad). Restrained CSS entrance (image fade/scale,
  staggered text) collapsed to static by the global reduced-motion rule.
- **Bento (§6)**: explicit `grid-template-areas` (`.kcrc-bento-areas`):
  community feature left across two rows, youth wide top-right, environment +
  international below; tablet two-column without orphaned half-width cards;
  mobile single column. Feature photograph uses `imageAspect="fill"` so the
  cell absorbs no stretched whitespace (§6.2).
- **Impact**: asymmetric two-column editorial treatment of the verified
  £30k+ 2026 figure (NumberFlow unchanged).
- **Country Fayre**: eyebrow, larger captioned photograph with gradient
  credit, both CTAs retained.
- **Network (§11)**: new `RotaryNetwork` component replaces the broken
  thin-line Animated Beam on the homepage — four labelled nodes
  (Kimbolton Castle Rotary Club / District 1070 / Rotary GB&I / Rotary
  International), static connectors and labels comprehensible before
  animation and under reduced motion; only a slow gold beam moves.
  Horizontal rail ≥ md, vertical stack below.
- **§14**: Featured projects wrapped in `ConditionalSection` with a curated
  fallback; events fallback retained.
- **Club life / membership**: club-life intro copy; membership navy band now
  carries a member photograph (Sam and Joy).

Evidence: `docs/design/screenshots/w6c-home-{390,768,1440}.png`,
`w6c-hero-*`, `w6c-zoom-*`. Iterated: hero overlay width, bento feature
whitespace, network beam initial positions, gradient contrast — all fixed
and re-verified.

Gates: lint 0 errors; tsc clean; vitest 156 passed / 3 skipped; Playwright
new `homepage.spec.ts` 4/4, full suite 77 passed with 4 pre-existing
CMS/feeds failures identical on main; build exit 0.
