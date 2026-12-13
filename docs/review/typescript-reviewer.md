# TypeScript Strictness Review — W3

Repo: `kimboltoncastlerotary` @ `main 4e0c2ed` · Scope: `src/**` (99 .ts/.tsx files)
Checks run: `tsc --noEmit` (pass), `eslint src` (clean). `tsconfig.json` has `strict: true`.
Reviewer: typescript-reviewer skill. Findings only — no code changed.

REFLEX advisory (laya-1.0): top-ranked worst finding was the `asRoleCarrier` unchecked cast (P=0.21), near-tied with the missing payload types and the calendar JSON cast; low confidence (0.0016), treated as advisory only.

## Severity counts

| Severity | Count |
|---|---|
| HIGH | 4 |
| MEDIUM | 13 |
| LOW | 8 |
| **Total** | **25** |

---

## Findings (top 25)

### HIGH

**H1. No generated Payload types; all 13 collections are untyped `CollectionConfig`.**
`src/payload/collections/*.ts` (all), `src/payload/payload.config.ts:24`
No `payload-types.ts` exists and no collection uses `CollectionCustomConfig<Slug, Doc>`. Consequences: hook args (`doc`, `data`, `previousDoc`) and `req.user` are loosely typed everywhere — e.g. `src/payload/hooks/revalidate.ts:22,30` reads `doc.status` with no type behind it, and `src/payload/collections/Events.ts:18` reads `data?.timezone` unchecked. A field rename in a collection config will not break any consumer at compile time.
**Fix:** generate `src/payload/payload-types.ts` (`payload generate:types`) and type each collection as `CollectionCustomConfig<'slug', Doc>`; then type the hooks against the generated doc.

**H2. `FORM_SCHEMAS` erases per-schema types with bare `z.ZodType`.**
`src/lib/forms/schemas.ts:87` — `Record<FormKey, z.ZodType>`; in zod 4 the default output type is `unknown`, so `safeParse(...).data` is `unknown` and `src/lib/forms/actions.ts:73` must cast: `parsed.data as Record<string, unknown>`. The four exported `JoinInput`/`VolunteerInput`/… types (schemas.ts:80-83) are therefore never actually used at the call site.
**Fix:** type the map as `Record<FormKey, z.ZodType<{ name: string; email: string; ... }, unknown>>` or a union of the concrete schema types, and drop the cast in actions.ts:73.

**H3. `asRoleCarrier` casts `unknown` → `RoleCarrier` with no runtime narrowing.**
`src/payload/access.ts:25-27` — `return user as RoleCarrier;`. Every access control in the app (`access.ts:52,56,60`, `collections/Users.ts:31`, `collections/Enquiries.ts:17-19`) trusts this cast. If `req.user` is a non-object or `roles` is not an array, `hasRole` misbehaves silently instead of failing.
**Fix:** narrow at runtime (`typeof user === "object" && user !== null && Array.isArray((user as ...).roles)`) or type the parameter as the Payload `User` type once H1 lands.

**H4. `parseFeedEntry` throws raw `ZodError`, breaking the typed-error contract.**
`src/lib/feeds/schema.ts:91-92` — `errors.ts` documents "Every failure a worker or endpoint can surface has a stable machine code", and adapters throw `FeedParseError`; but `parseFeedEntry` lets `ZodError` escape. Callers catching `FeedError` (e.g. `worker.ts:110` `isRetriableFeedError`) will mis-classify parse failures.
**Fix:** wrap: `try { return ...parse(value) } catch (e) { throw new FeedParseError(...) }`.

### MEDIUM

**M1. Unsafe cast after a `.some()` guard instead of narrowing.**
`src/app/(public)/news/page.tsx:42-43` — `SOURCES.some(...)` then `params.source as NewsItem["source"] | "all"`. The guard proves membership but the cast bypasses it.
**Fix:** `SOURCES.find((s) => s.value === params.source)?.value ?? "all"`.

**M2. Parsed JSON cast to `RawCalendarEvent[]` without element validation.**
`src/lib/feeds/district-calendar-adapter.ts:155` — `for (const raw of parsed as RawCalendarEvent[])`. `Array.isArray` is checked (line 148) but elements may be non-objects; the inline `!raw || typeof raw.title !== "string"` guard partially covers this, yet `raw.start`/`raw.url` are read untyped.
**Fix:** validate each element with a small zod schema or a type guard before use.

**M3. Non-null assertion on split result.**
`src/lib/forms/actions.ts:35` — `forwarded.split(",")[0]!.trim()`. `split` always returns ≥1 element, so the `!` is unsound-in-spirit; use a guard or `?? ""`.

**M4. `as number` on a possibly-empty array element.**
`src/lib/forms/rate-limit.ts:20` — `const oldest = recent[0] as number;` inside `recent.length >= MAX_HITS`, so it is safe in practice, but a `if (recent[0] === undefined)` guard or `recent[0] ?? now` removes the cast.

**M5. `console.*` left in production paths.**
`src/lib/feeds/worker.ts:54` (alert fallback), `src/lib/forms/actions.ts:93`, `src/lib/forms/mail.ts:97`. Use a structured logger or at least gate dev-only logging.

**M6. Route handlers missing explicit return types (Next 16 route typing).**
`src/app/api/health/route.ts:7`, `src/app/feeds/events.ics/route.ts:39`, `src/app/rss.xml/route.ts:27` — `export async function GET()` with no `Promise<Response>` (or Next `RouteHandler`) return type. Inferred types hide accidental signature drift.
**Fix:** annotate `: Promise<Response>` or use `satisfies RouteHandler<{ Params: ... }>`.

**M7. `generateStaticParams` missing return types.**
`src/app/(public)/news/[slug]/page.tsx:12`, `src/app/(public)/our-work/[category]/[slug]/page.tsx:19`, `src/app/(public)/whats-on/[slug]/page.tsx:12`. Annotate `: { slug: string }[]` / the concrete param shape so Next's generated-type contract is checked.

**M8. Zod schema drift vs Payload collection options.**
`src/lib/forms/schemas.ts:34-38` (`interest: ["visit","join","more-info"]`) vs `src/payload/collections/Enquiries.ts:25-29` (`purpose: ["membership","volunteer","contact","support"]`). The two vocabularies describe the same enquiry concept but share no type; a future "persist form to Enquiries" change will drift silently.
**Fix:** derive one from the other (single source of truth) or add a compile-time mapping test.

**M9. `zoneOffsetMinutes` can return NaN silently.**
`src/lib/feeds/time.ts:33-45` — `get()` returns `Number(parts.find(...)?.value)`; a missing part yields `NaN`, propagating through `Date.UTC` and the two-pass correction with no error. Untrusted-input boundary (district calendar timestamps).
**Fix:** guard `Number.isNaN` on each part and throw `FeedParseError`.

**M10. `isoUtcDatetime` accepts any `Date.parse`-able string, not ISO-8601.**
`src/lib/feeds/schema.ts:37-40` — the refine only checks `!Number.isNaN(Date.parse(value))`, so `"March 5"` passes while the doc comment claims ISO-8601 UTC. Schema drift vs its own contract.
**Fix:** add an ISO-8601 regex refine, or rename/adjust the comment.

**M11. `content-length` parse treats missing header as 0.**
`src/lib/feeds/http.ts:84` — `Number(response.headers.get("content-length"))` is `Number(null) === 0`, which passes `Number.isFinite` and the cap check; harmless today but the intent ("declared size") is not expressed. Use `?? NaN` or check for `null` explicitly.

**M12. Hook return values rely on inference.**
`src/payload/hooks/revalidate.ts:20,29` — `publishRevalidate`/`deleteRevalidate` return `doc` with no annotated return type; once H1 lands these should be typed against the generated doc so the hook contract is checked.

**M13. `EnquiryForm` action prop and components lack explicit return types.**
`src/components/sections/enquiry-form.tsx:34` and siblings (`cards.tsx:20,70,96`, `site-header.tsx:16`, `page-header.tsx:4`) — exported components have inferred `JSX.Element` returns. Minor, but explicit annotations keep prop/return contracts visible in diffs.

### LOW

**L1. `entry as Record<string, unknown>` in canonicalisation.**
`src/lib/feeds/adapter.ts:44` — acceptable for key-sorted JSON, but a typed `Object.entries(entry)` loop would avoid the cast.

**L2. `makeNewsItem`/`makeEvent` swallow all errors via bare `catch`.**
`src/lib/feeds/adapter.ts:73,105` — intentional ("one bad item never sinks a feed") but the catch is untyped `unknown` and discards the reason; log at debug level.

**L3. `fetchFeed` timeout detection by error name.**
`src/lib/feeds/http.ts:66` — `error.name === "TimeoutError"` string check; fine, but a typed guard (`error instanceof DOMException && error.name === "TimeoutError"`) is stricter.

**L4. `mail.ts` SMTP `expect(250)` after non-250 replies.**
`src/lib/forms/mail.ts:107-113` — if the server replies e.g. `421`, `pending` rejects only on `code >= 400`; a 3xx leaves the promise pending until socket close. Not a TS issue; typing `expect` to return the line is already done — consider annotating the session state machine.

**L5. `Number(process.env.SMTP_PORT ?? 1025)` unvalidated.**
`src/lib/forms/mail.ts:95` — `NaN` port if env is garbage; `net.connect` will throw later. Validate with a zod/coercion at boundary.

**L6. `Where` filter built then returned via intermediate.**
`src/payload/access.ts:49-51` — `const publishedOnly: Where = ...; return publishedOnly;` — inline it; no type risk, pure noise.

**L7. `ROLES` spread into select options loses tuple typing.**
`src/payload/collections/Users.ts:33` — `options: [...ROLES]` widens to `string[]`; fine for Payload, but `ROLES` itself is correctly `as const` — keep.

**L8. `TODAY_ISO` computed at module load.**
`src/lib/format.ts:22` — documented (Cache Components), but a stale build-time date is a correctness risk, not a type one; consider `connection()`-scoped computation in dynamic routes.

---

## Worst three (per review + REFLEX advisory)

1. **H1 — no generated Payload types / untyped collections.** The single largest strictness gap: every hook, access function and future consumer operates on untyped docs.
2. **H2 + actions.ts:73 — `z.ZodType` erasure forcing a cast.** The form boundary is the only untrusted-input path into mail delivery, and its types are erased exactly where they matter.
3. **H3 — `asRoleCarrier` unchecked cast.** All access control rests on one unverified `as`.

## Verdict

**Warning→Block boundary:** no CRITICAL security issues; 4 HIGH type-safety issues → per skill criteria, **Block** until H1–H4 are addressed (H1/H3 are quick wins; H2/H4 are small local fixes).
