# Creative component registry

Selected creative components for the W5 redesign (PLAN.md §3 "Frontend libraries and
component selection"). Foundations live in `src/components/creative/`; later workstreams
copy/adapt the upstream sources into those paths as each component is actually used.
Every wrapper honours `prefers-reduced-motion` via the shared `useReducedMotion()` hook
(`src/components/creative/use-reduced-motion.ts`): motion is suppressed, content stays
visible, and no autoplay is unavoidable.

Licence verification date: 2026-12-14 (web check).

| Component | Framework / source | Docs URL | Licence | Implementation path | Purpose on this site | Adaptations | Accessibility | Reduced-motion behaviour |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hero Parallax | Aceternity UI (React + Tailwind + Motion) | https://ui.aceternity.com/components/hero-parallax | Aceternity License (free components: use in end products; no resale of templates made from items) — verify at adoption | src/components/creative/hero-parallax.tsx | Full-region photographic hero: image layer + full-width directional `overlay` layer + constrained content (W6 §5.1) | Single-layer parallax; `overlay` prop paints a full-region gradient between image and content; CSS entrance animations; image from asset register | Text over image keeps WCAG AA contrast; heading is real h1 | Parallax offset and entrance animations disabled; static hero remains |
| Bento Grid | Aceternity UI | https://ui.aceternity.com/components/bento-grid | Aceternity License (as above) | src/components/creative/bento-grid.tsx | Areas of work, selected projects, featured stories | `layout="areas"` uses explicit grid-template-areas (.kcrc-bento-areas, globals.css); spans via token classes otherwise | Grid items are focusable/keyboard-reachable; no hover-only content | None needed (layout, not motion) |
| Timeline | Aceternity UI | https://ui.aceternity.com/components/timeline | Aceternity License (as above) | src/components/creative/timeline.tsx | Club history scrollytelling | Semantic ol/li; content readable without JS | Ordered list semantics; markers decorative (aria-hidden) | Line draw animation replaced by static line |
| Tracing Beam | Aceternity UI | https://ui.aceternity.com/components/tracing-beam | Aceternity License (as above) | src/components/creative/tracing-beam.tsx | Decorative section-divider beam | SVG stroke-dashoffset; single beam, slow duration | aria-hidden decoration | Beam static at full opacity |
| Focus Cards | Aceternity UI | https://ui.aceternity.com/components/focus-cards | Aceternity License (as above) | src/components/creative/focus-cards.tsx | Project/programme highlight cards | Keyboard focus drives the same state as hover (no hover-only content) | Cards are links/buttons with visible focus ring token | Focus/scale transitions suppressed |
| Expandable Cards | Aceternity UI | https://ui.aceternity.com/components/expandable-cards | Aceternity License (as above) | src/components/creative/expandable-cards.tsx | Project detail reveals | Built on details/summary for native keyboard + SR support | Native disclosure semantics | Height/opacity transition suppressed; instant expand |
| Blur Fade | Magic UI | https://magicui.design/docs/components/blur-fade | MIT | src/components/creative/blur-fade.tsx | Section entrance reveals | IntersectionObserver-triggered once; no infinite loop | Content visible to SR regardless; animation is presentational | Renders fully visible, no blur |
| Animated Beam | Magic UI | https://magicui.design/docs/components/animated-beam | MIT | src/components/creative/animated-beam.tsx | Decorative connector between bento/timeline items | Single beam; duration tokenised | aria-hidden | Beam hidden or static |
| Rotary Network | Magic UI animated-beam (adapted, W6 §11) | https://magicui.design/docs/components/animated-beam | MIT | src/components/creative/rotary-network.tsx | Rotary Beyond Kimbolton organisational map: club → District 1070 → GB&I → International | Four labelled nodes, static connectors; slow gold beam per connector; horizontal ≥ md, vertical below | role="img" with full aria-label; labels are real SVG text, readable pre-animation | Beams suppressed; nodes, lines and labels static |
| Animated List | Magic UI | https://magicui.design/docs/components/animated-list | MIT | src/components/creative/animated-list.tsx | Staggered reveal of news/impact lists | Stagger capped; list semantics preserved (ul/li) | List semantics intact | Items render visible, no stagger |
| Dotted Map | Magic UI | https://magicui.design/docs/components/dotted-map | MIT | src/components/creative/dotted-map.tsx | District/GB&I/International network illustration around Kimbolton | Must not imply technical hierarchy or live feed status; static dot field with optional connection lines | Decorative unless labelled; labels real text | Dots static |
| Globe | Magic UI | https://magicui.design/docs/components/globe | MIT | src/components/creative/globe.tsx | Only if it contributes meaningful info (Rotary global reach) | Rotation slow, optional; default off until justified | aria-hidden decoration | Rotation stopped |
| NumberFlow | number-flow (Barvian) | https://number-flow.barvian.me/ | MIT | src/components/creative/number-flow.tsx | Verified, dated impact statistics only | Static accessible number always present; animation optional; package install deferred to consuming workstream | Number exposed as text; animation aria-hidden | Static number, no odometer motion |
| Embla Carousel | embla-carousel-react | https://www.embla-carousel.com/ | MIT | src/components/creative/carousel.tsx | Galleries only where useful | Accessible static fallback (grid) when Embla not installed or reduced motion; lazy import | Roving focus / arrow keys via Embla; fallback is plain list | Static grid fallback |

## Foundation rules

1. One implementation per interaction; no mixing primitive systems.
2. All motion tokens come from `src/app/globals.css` (`--motion-*`); no component-local durations.
3. No hover-only content: every hover effect has a focus equivalent.
4. Images come only from `public/images/rotary/` per `docs/content/asset-register.md`.
5. Heavy optional components (Globe, Embla, NumberFlow) are lazy/optional; the page must
   be complete without them.