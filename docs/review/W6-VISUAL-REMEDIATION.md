# W6 visual remediation report

## Typography
- Problem: nav/body/button/h1 computed 'Times New Roman'. Root cause: circular
  `--font-sans: var(--font-sans)` in @theme inline + next/font variable scoped to inner div;
  later regression: root layout wrapper dropped `import "./globals.css"`.
- Fix: de-circularised stack inlined into @theme inline; globals imported in (public)/(payload)
  layouts; Open Sans variable on html. Verified computed font-family Open Sans (typography.spec).
- Georgia applied selectively to hero headline and section headings (.font-editorial).

## Hero
- Problem: overlay confined to inner container; rectangular panel over photo.
- Fix: full-region image + full-width directional gradient + constrained content; two-line
  headline, eyebrow, gold primary CTA. Reduced motion static.

## Bento
- Problem: auto-placement gaps, stretched cards. Fix: explicit grid-template-areas
  (.kcrc-bento-areas), fill feature cell, one element per area (gridArea removed from Image).

## Photography
- Focal points + per-image aspect (see image-art-direction.md); crops corrected per §7.3.

## Landing pages / articles / hub
- Distinct compositions (W6D); editorial templates with captions/credits/related (W6E);
  magazine hub with featured story + honest wider-Rotary sections (W6E).

## Header / footer
- Logo prominence, no duplicated club name, Open Sans nav; compact 4-group footer with
  expandable mobile groups and always-visible charity reg.

## Empty sections / test data
- ConditionalSection + hasContent(); curated fallbacks; dev cleanup endpoint + global
  setup/teardown; test records purged from review env.

## Verification
- 67 screenshots at 390/768/1024/1440/1920 in docs/design/screenshots/w6-final/, vision-inspected.
- §19 regression spec: broken images, overflow, dev indicators, CTA destinations, reduced motion.
- Gates: lint 0 errors; tsc clean; vitest; playwright; build exit 0.

## Outstanding
- External approvals (F06, A08, C09–C14, gates) unchanged. Minor: carousel arrow tap padding,
  hero mobile gradient depth — deferred polish.
