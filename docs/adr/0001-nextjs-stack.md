# ADR-0001: Next.js 16 App Router + TypeScript strict + Tailwind v4 + shadcn/ui

**Date**: 2026-12-13 · **Status**: accepted · **Deciders**: Alfred

## Context
PLAN.md §3 proposes Next.js App Router, React, TypeScript, Tailwind, shadcn/ui (Radix), Lucide, Motion. The sibling Country Fayre repo runs Next 16.5 static-export; this site needs server functions, so the same major line keeps tooling familiar while changing the deployment shape.

## Decision
Next.js 16.5 App Router, React 19, TypeScript `strict`, Tailwind v4 with CSS semantic tokens, shadcn/ui configured for Radix + Lucide, zod at every boundary. Motion only where PLAN §3 selects it; everything honours prefers-reduced-motion.

## Alternatives Considered
### Vite + React SPA
- **Pros**: simpler client model. **Cons**: no server functions for CMS/forms/ingestion; SEO weaker. **Why not**: PLAN requires server-side rendering and revalidation.
### Next.js Pages Router
- **Pros**: familiar. **Cons**: App Router is the supported path for Payload 3 and streaming. **Why not**: legacy.

## Consequences
Positive: one framework for public site, CMS admin, feeds, forms. Negative: Next 16 is new — AGENTS.md-style doc checks required (see Fayre repo convention); bundle discipline needed for Motion/Aceternity picks.
