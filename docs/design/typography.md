# Typography system — Kimbolton Castle Rotary Club

W6B remediation, 2026-12-14. Brief: W6 §4 (typography), §15 (spacing), §19 (regression checks).

## 1. Root cause of the serif-everywhere defect

The W5 review found serif typography across navigation, body, buttons, labels
and cards. Two compounding defects in `src/app/globals.css`:

1. **Circular self-reference.** The `@theme inline` block defined
   `--font-sans: var(--font-sans);`. A custom property that references itself
   is invalid at computed-value time, and Tailwind emits it into
   `@layer theme { :root }`, shadowing/confusing the real stack.
2. **Variable scoping.** The real stack lived in an unlayered
   `:root { --font-sans: var(--font-open-sans), … }`. next/font defines
   `--font-open-sans` only on the wrapper element that carries the generated
   variable class — a `div` **inside** `<body>`. Custom properties inherit
   downward, never upward, so on `:root`/`html`/`body` the reference was
   undefined with no fallback → the whole declaration was invalid at
   computed-value time → `--font-sans` computed empty → every
   `font-family: var(--font-sans)` fell back to the browser default
   (Times New Roman in Chromium).

**Browser evidence (before):** computed `font-family` on nav link, body,
header button and `h1` was `"Times New Roman"`; `--font-sans` computed empty
on `html` and `body`.

## 2. Fix

- Deleted the circular `@theme inline` declaration and the duplicated
  `:root` typography block.
- `@theme inline` now inlines the real stack directly:
  `--font-sans: var(--font-open-sans, "Open Sans"), "Open Sans", "Segoe UI",
  Arial, Helvetica, sans-serif;` — the `var()` fallback means the utility
  resolves even where the next/font variable is not in scope, and the
  generated `font-sans`/`font-heading` utilities carry the real stack.
- `--font-editorial` inlines `Georgia, "Times New Roman", serif` (also
  de-circularised).
- next/font Open Sans (`variable: "--font-open-sans"`, latin, swap) is kept
  in `src/app/layout.tsx`; Georgia remains a system serif, used only
  selectively via `font-editorial`.

**Browser evidence (after):** computed `font-family` on html/body is
`"Open Sans", "Open Sans", "Segoe UI", Arial, Helvetica, sans-serif`.

## 3. Required hierarchy (brief §4.2)

| Element | Typeface |
|---|---|
| Navigation, body, buttons, form controls, labels/captions, card descriptions, source labels, dates/metadata | Open Sans (global `font-sans`) |
| Selected major editorial headings, quotations | Georgia (`font-editorial`, applied selectively) |
| Charitable impact statistics | Open Sans (global stack) |

## 4. Responsive type scale (brief §4.3)

Tailwind v4 `@theme` text tokens with bounded `clamp()` (min = mobile, max =
desktop), each with its own line-height and letter-spacing:

| Token | Mobile → Desktop | Line height | Tracking | Used for |
|---|---|---|---|---|
| `text-hero` | 38px → 80px | 1.05 | −0.02em | Homepage hero H1 |
| `text-page-title` | 34px → 60px | 1.10 | −0.015em | Page/article H1, impact statistic |
| `text-section` | 26px → 40px | 1.15 | −0.01em | Section H2s |
| `text-card` | 18px → 24px | 1.25 | — | Card/tile headings |
| `text-body` | 16px → 18px | 1.60 | — | Body copy (set on `body`) |
| `text-nav` | 14px → 16px | 1.40 | — | Primary navigation |
| `text-meta` | 12px → 14px | 1.40 | — | Metadata, footer group titles, legal bar |

Paragraph measure is capped by `.kcrc-prose-measure` (65ch) to avoid long
desktop lines.

## 5. Spacing system (brief §15)

Tokens in `:root` (`src/app/globals.css`):

- `--header-height: 4.5rem` — sticky header min-height.
- `--hero-min-height: clamp(26rem, 55vh, 40rem)` — hero floor.
- `--section-pad-y: clamp(3rem, 2.1rem + 4.5vw, 6rem)` — large introductory
  sections (`.kcrc-section`).
- `--section-pad-y-compact: clamp(2rem, 1.6rem + 2vw, 3.5rem)` — supporting
  sections (`.kcrc-section-compact`).
- `--content-width: 72rem` / `--content-width-narrow: 45rem` — container
  measures (`.kcrc-container`, `.kcrc-container-narrow`).
- `--gutter: clamp(1rem, 0.6rem + 1.6vw, 2rem)` — fluid page gutter.

## 6. Automated checks

- `tests/e2e/typography.spec.ts`: computed font-family assertions for body,
  primary nav and header CTA (must match Open Sans, never serif); hero
  heading size within 38–80px; horizontal-overflow checks at 390px and
  1440px.
- `src/lib/content/section-utils.test.ts`: `hasContent()` unit tests for the
  empty-section rule (§14).

## 7. Outstanding

- Georgia is available but not yet applied to any selected editorial heading
  or quotation (W6C–W6E art-direction phases).
- Section pages still use ad-hoc `py-12` padding in places; migration to
  `.kcrc-section`/`.kcrc-section-compact` continues with each page's art
  direction pass.