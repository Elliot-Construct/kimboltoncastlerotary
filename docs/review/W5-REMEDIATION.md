# W5 remediation log

## W5A — factual remediation + content provenance + TODO reconciliation

Branch `w5/a`, worktree `../kcrc-w5a`. Commit: `w5a: factual corrections + provenance register`.

### Implemented / verified (2026-12-14)

- Country Fayre 2027 date corrected to Sunday 11 July 2027 (`data.ts` EVENTS `country-fayre-2027`); source: countryfayre README + check-export.mjs + live homepage banner.
- Homepage impact figure corrected from "over £27,000" (2025 figure) to "more than £30,000 … in 2026"; source: live /causes-supported/.
- Meetings corrected: Thursday evenings, The Snooty Tavern (Great Staughton) / Grafham Water Sailing Club (Perry), contact beforehand; "Just turn up" removed from /about/meetings. Weekly-meeting event re-dated to Thu 2026-12-17.
- Alex Tudor charter night NEWS dated 2026-05-28; District Quiz Champions NEWS dated 2025-04-09 with final venue/date in summary.
- Removed unsupported generated items: `burns-night-supper` (2027-01-25), `charter-dinner` (2027-02-06) events; `burns-night-2027` news item.
- Organiser wording on /country-fayre set to the exact approved sentence; Sporting Bears represented per original source (/about/).
- Provenance register written: `docs/content/content-provenance.md` (per-fact source URL + verification date).
- TODO.md reconciled: E04, E06, E10 reopened with evidence notes; A04/A10 annotated with live-verified evidence.
- Gates: `npm run lint`, `npx tsc --noEmit`, `npm run test` — see commit evidence below.

### Blocked

- None. (Publisher permissions for feed sources remain open under F06/F07, unrelated to W5A.)

### Deferred

- G13 Country Fayre cross-link/redirect PR — separate PR per TODO execution rules.
- Seed record `club-intro-and-meetings` keeps the archival "Sunday 19 July" 2026 sentence deliberately; a 2027 update note can be added when the CMS content wave (G02) lands.