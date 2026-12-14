# W5 build plan — visual, editorial and operational remediation

Baseline: `1041239` (main). Assignment: W5 brief (2026-12-14). CI payment failure is out of scope per Elliot.

REFLEX (laya-1.0, p=0.40): parallel waves.

## Waves and file ownership

| Wave | Agent | Branch / worktree | Owns (exclusive) |
| --- | --- | --- | --- |
| 1 | W5A facts | `w5/a` `../kcrc-w5a` | `src/lib/content/data.ts` (facts), `docs/content/content-provenance.md`, `TODO.md`, `docs/review/W5-REMEDIATION.md` |
| 1 | W5C imagery+tokens | `w5/c` `../kcrc-w5c` | `public/images/rotary/**`, `docs/content/asset-register.md`, `docs/design/component-registry.md`, `src/app/globals.css`, `src/components/creative/**` |
| 1 | W5F feeds | `w5/f` `../kcrc-w5f` | `src/lib/feeds/**`, `src/jobs/feed-sync.ts`, `src/app/rss.xml/**`, `src/app/feeds/**`, Sources/ImportedItems/Events collections |
| 1 | W5G security | `w5/g` `../kcrc-w5g` | `src/lib/feeds/http.ts`, `src/lib/forms/**`, `src/middleware.ts`, `next.config.ts`, media fields, `scripts/create-admin.ts` |
| 2 | W5BD nav+redesign | `w5/bd` | header/nav, `/about`, `/our-work`, `/news-and-events`, `/get-involved`, homepage sections, breadcrumbs, sitemap, navigation tests |
| 2 | W5E CMS layer | `w5/e` | `src/lib/content/access.ts`, dynamic `[slug]` routes for news/projects, editorial controls, media relationships, revalidation |
| 3 | W5H verification | `w5/h` | browser screenshots, regression runs, `docs/design/visual-review.md`, final remediation report merge |

Contract between W5BD and W5E: W5E exports typed accessors from `src/lib/content/access.ts`
(`getPublishedNews`, `getNewsBySlug`, `getPublishedProjects`, `getProjectBySlug`,
`getPublicEvents`, `getSiteSettings`, `getPeople`); W5BD pages consume them, never raw arrays.

## Integration rules

- Children commit, never push; I merge wave-by-wave into `main` and push.
- Merge order per wave: A → C → F → G (wave 1), then E → BD (wave 2), then H.
- Gates after every merge: `npm run lint`, `npx tsc --noEmit`, `npm run test`, `npx playwright test`, `npm run build`.
- No production DNS / Fayre route changes; G0–G6 gates untouched.

## Acceptance tracking

`docs/review/W5-REMEDIATION.md` records per-requirement: implemented+verified / awaiting external
verification / partial / blocked / deferred / not implemented, with commit, file, verification method.