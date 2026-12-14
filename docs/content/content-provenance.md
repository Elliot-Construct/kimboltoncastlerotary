# Content provenance register — W5A factual remediation

All facts below verified against the live Country Fayre site and/or the
`countryfayre` source repo on **2026-12-14** (Europe/London). No dates or
figures are invented; where unknown, omitted.

| # | Fact | Corrected value | Source | Verified |
|---|------|-----------------|--------|----------|
| 1 | Country Fayre 2027 date | Sunday 11 July 2027 (was 18 July 2027 in `src/lib/content/data.ts`) | `countryfayre` repo `README.md` ("The homepage announces **Sunday 11 July 2027**"), `scripts/check-export.mjs` (asserts visible date "Sunday 11 July 2027"), live homepage banner at https://www.kimboltoncountryfayre.com/ | 2026-12-14 |
| 2 | 2026 fundraising result | more than £30,000 (was "over £27,000" on homepage; £27,000 is the 2025 figure quoted on /about/) | https://www.kimboltoncountryfayre.com/causes-supported/ ("The 2026 Fayre raised more than £30,000 for charity"); `countryfayre` repo `src/app/page.tsx` and `src/content/guide.json` | 2026-12-14 |
| 3 | Meetings | Thursday evenings at two alternative venues: The Snooty Tavern, Great Staughton and Grafham Water Sailing Club, Perry; visitors asked to contact beforehand (was "Just turn up" on /about/meetings) | https://www.kimboltoncountryfayre.com/kimbolton-castle-rotary-club/ ("We meet on Thursday evenings at two alternative venues… The Snooty Tavern in Great Staughton and Grafham Water Sailing Club in Perry… please make first contact by emailing Eric") | 2026-12-14 |
| 4 | Alex Tudor Charter Night article date | 28 May 2026 (was 2026-10-03 in NEWS) | https://www.kimboltoncountryfayre.com/kimbolton-castle-rotary-club/ ("Charter Night at Kimbolton Castle on 28 May 2026"; image `Alex-Tudor-28-May-2026`) | 2026-12-14 |
| 5 | District Quiz Champions final | 9 April 2025, Peterborough Milton Golf Club (NEWS publishedAt was 2026-11-14) | https://www.kimboltoncountryfayre.com/district-quiz-champions/ ("final at Peterborough Milton Golf Club on 9 April 2025") | 2026-12-14 |
| 6 | Generated upcoming social-event dates | Removed: `burns-night-supper` (2027-01-25), `charter-dinner` (2027-02-06) events and `burns-night-2027` news item — no source supports these dates; source records only the traditions without dates | Absence of dates in https://www.kimboltoncountryfayre.com/kimbolton-castle-rotary-club/ (Burns Night / Charter Night sections give no future dates); `content/seed/records.ts` editorialNotes ("Source gives no year… do not invent one") | 2026-12-14 |
| 7 | Organiser wording | Exactly: "The annual Country Fayre is organised by Kimbolton Castle Rotary Club Charitable Trust (Registered Charity No 1202957). Bedford Castle Rotary Club provides volunteers, as do other clubs, and organises the raffle." Sporting Bears per original source: "Sporting Bears Motor Club provides the classic car element and receives a proportion of net proceeds for their children's charities." | https://www.kimboltoncountryfayre.com/about/ ("Who puts it together" section, verbatim); `countryfayre` repo `src/content/pages.json` | 2026-12-14 |

## Files corrected

- `src/lib/content/data.ts` — facts 1–6 (EVENTS dates/venues, NEWS dates/summaries, removed generated items).
- `src/app/(public)/page.tsx` — fact 2 (homepage impact figure).
- `src/app/(public)/country-fayre/page.tsx` — fact 7 (organiser wording + metadata).
- `src/app/(public)/about/meetings/page.tsx` — fact 3 (venues + contact-beforehand).
- `src/lib/content/content.test.ts`, `tests/e2e/calendar.spec.ts` — test references to removed events / old dates.

## Unchanged (verified accurate)

- `content/seed/records.ts` — faithful migration of the 2026-12-04 capture; "Sunday 19 July" there refers to the 2026 Fayre and is correct as archival content.
- Charity number 1202957 (`src/lib/content/site.ts`, seed records) — matches live site footer and /about/.