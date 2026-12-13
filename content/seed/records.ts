import type { SeedPageRecord } from "./seed-collection";

/**
 * Migrated seed records from the Kimbolton Country Fayre page registry
 * (countryfayre repo, src/content/pages.json — 26 pages captured
 * 2026-12-04 from kimboltoncountryfayre.com).
 *
 * Rules (PLAN §5, W2 brief):
 * - Every record carries provenance: source slug, original URL, capture
 *   date, attribution.
 * - Status is always draft; nothing here is published.
 * - No invented figures, dates or contacts. Impact amounts stay null
 *   until verified against official records.
 */

const FAYRE_CAPTURED = "2026-12-04";
const FAYRE_BASE = "https://kimboltoncountryfayre.com";

const CLUB_PAGE = `${FAYRE_BASE}/kimbolton-castle-rotary-club/`;
const RYLA_PAGE = `${FAYRE_BASE}/ryla/`;
const PLASTIC_PAGE = `${FAYRE_BASE}/end-plastic-soup/`;
const QUIZ_PAGE = `${FAYRE_BASE}/district-quiz-champions/`;
const CAUSES_PAGE = `${FAYRE_BASE}/causes-supported/`;

const CLUB_ATTRIBUTION =
  "Kimbolton Country Fayre website (kimboltoncountryfayre.com), captured 4 December 2026";
const CAUSES_ATTRIBUTION =
  "Kimbolton Country Fayre 'Where The Money Goes' page (kimboltoncountryfayre.com/causes-supported/), captured 4 December 2026";

export const seedPages: SeedPageRecord[] = [
  {
    title: "Kimbolton Castle Rotary Club — introduction and meetings",
    slug: "club-intro-and-meetings",
    summary:
      "Who the club is, where it meets, and how to make first contact — migrated from the Fayre's club page.",
    body: [
      "Kimbolton Castle Rotary Club is the principal organiser of the Kimbolton Country Fayre & Classic Car Show — now eastern England's biggest annual gathering of classic cars. The 2026 Country Fayre is on Sunday 19 July, and over 1,000 classic cars plus several thousand members of the public are expected.",
      "The club is centred on the historic small town of Kimbolton, but many active members live as far afield as Rushden, St Neots, Keysoe, Offord, Buckden, Perry, Spaldwick and Grafham village. The club has recently included Perry in its Rotary roadside crocus planting programme.",
      "Meetings are on Thursday evenings at two alternative venues, both of which serve excellent food in comfortable surroundings: The Snooty Tavern in Great Staughton and Grafham Water Sailing Club in Perry.",
      "Visitors are welcome at evening meetings without cost or obligation; first contact is by email to Eric at kimboltoncastlerotaryclub@gmail.com. Otherwise the club's Rotary dress code is distinctly casual.",
    ].join("\n\n"),
    provenance: {
      sourceSlug: "kimbolton-castle-rotary-club",
      sourceUrl: CLUB_PAGE,
      sourceDate: FAYRE_CAPTURED,
      attribution: CLUB_ATTRIBUTION,
      wpSourceId: 927,
    },
    impactAmount: null,
    editorialNotes:
      "Source page states the Fayre annually raises around £25,000 for charities designated by Kimbolton Rotarians and Sporting Bears — unverified, do not publish as a figure. Confirm the email contact channel is an approved public contact before publishing (PLAN §5). Legal distinction between Kimbolton Castle Rotary Club and Kimbolton Castle Rotary Club Charitable Trust (CIO, registered charity no. 1202957) must be reconciled before launch.",
  },
  {
    title: "River Kym wildlife pond",
    slug: "river-kym-wildlife-pond",
    summary:
      "The club's new wildlife pond at its nature site adjacent the River Kym off Tilbrook Road, Kimbolton.",
    body: [
      "Kimbolton Castle Rotarians have been digging and installing a new wildlife pond at the club's nature site adjacent the River Kym off Tilbrook Road in Kimbolton. Pictures from Saturday 21 February 2026 show the pond being dug out and then filled; it will become a haven for water-loving creatures and plants.",
    ].join("\n\n"),
    provenance: {
      sourceSlug: "kimbolton-castle-rotary-club",
      sourceUrl: CLUB_PAGE,
      sourceDate: FAYRE_CAPTURED,
      attribution: CLUB_ATTRIBUTION,
      wpSourceId: 927,
    },
    impactAmount: null,
  },
  {
    title: "Roadside crocus planting",
    slug: "crocus-planting",
    summary:
      "The club's Rotary roadside crocus planting programme, recently extended to Perry.",
    body: [
      "Kimbolton Castle Rotary Club runs a Rotary roadside crocus planting programme. The programme has recently been extended to include Perry.",
    ].join("\n\n"),
    provenance: {
      sourceSlug: "kimbolton-castle-rotary-club",
      sourceUrl: CLUB_PAGE,
      sourceDate: FAYRE_CAPTURED,
      attribution: CLUB_ATTRIBUTION,
      wpSourceId: 927,
    },
    impactAmount: null,
  },
  {
    title: "End Plastic Soup",
    slug: "end-plastic-soup",
    summary:
      "The club's lead role as District 1070 Ambassador club for End Plastic Soup, by club Environment Lead Chris Davies.",
    body: [
      "Kimbolton Castle Rotary Club is the District 1070 Ambassador club for the Rotary movement 'End Plastic Soup', charged with removing discarded plastic from our natural environment and curtailing or preferably stopping the unnecessary use and disposal of single-use plastics in its events and everyday lives. As new research builds, reasons to stop using single-use plastics are exponentially increasing, so where with a little more effort we can reduce or stop a particular use, it would seem eminently sensible to do so.",
      "Plastic is, at the end of the day, a highly toxic material that has infiltrated every aspect of our daily lives. The goal above all others should be to stop manufacturing so much of it, eliminating unnecessary plastics like the single-use variety. The challenge is that plastic remains absurdly cheap to produce, and its many detrimental external costs are still, to many, acceptable.",
      "The largest source of micro and nano plastics is the fragmentation of larger items in the environment. Action to address the UN declared plastics crisis must therefore include a reduction in the production of a wider range of plastic products, rather than just those containing microplastics.",
      "Without action, plastic production could triple by 2060. Yet on conclusion of the Ottawa talks in April, where 180 nations debated the content of the global plastic pollution treaty — with text containing more than 60 references to microplastics — some nations seem set on a path to increase production rather than reduce it. New material processes, such as biodegradable plastics with heat-resistant bacterial spores that activate on disposal in an organic environment, may offer benefits in specific circumstances but will not solve plastic pollution.",
      "A global plastic treaty will only work if it caps production, and production is linked to demand. Recycling is better than landfill or incineration, but it is also bad for the environment: every time plastic is recycled it degrades and cannot be recycled more than a few times. A study published in May 2024 found that a single plastic recycling facility, even with filters, might emit 3 million pounds by weight of microplastic a year in its wastewater, which flows into the environment. So we just need to stop.",
      "Many in the club have taken several steps to reduce single-use plastic: not buying water in plastic bottles, using refill stations, buying 5-litre containers of bodywash, conditioner and washing-up liquid instead of multiple smaller containers, and switching to glass bottles — or better, recycled glass — aluminium and recycled board containers where easily available alternatives exist.",
      "Three things may drive a step change in personal action. First, nobody likes being greenwashed: when Waitrose installed a single recycling bin about the size of a dustbin for all its customers, with a slot that only takes a few pieces at a time, the author wrote to them on multiple occasions and now leaves a bag of film next to their container when he has enough. Second, increasing evidence links nanoplastics to an increased incidence of strokes and heart attacks; they have been found in plaque lining arteries, and inhaled nanoplastics can cross membranes into the blood supply. A UNEP report found that of the 13,000 known chemicals associated with plastics and their production, at least 3,200 have one or more hazardous properties of concern; ten groups are of major concern, such as 'forever chemicals'. Endocrine-disrupting chemicals short-circuit the hormone system even in very low doses, leading to obesity, cancer and other diseases — and microplastics have now been found in human testicles. Third, and probably most impactfully, taxes — though with the electoral system as it is, no UK Government is likely to risk such a move until the expected astronomic health costs hit.",
      "The Kimbolton Country Fayre committee has moved from asking participants to move away from single-use plastic to running the event single-use-plastic-free: stall holders and caterers must swap out their single-use plastic items, reusable cable ties are advocated, drinks are no longer sold in plastic bottles, and ice cream vendors use wooden spoons.",
      "As a club, members engage in litter picks in Kimbolton and surrounding villages and, via the Young Environmentalist competition, encourage young people to engage with environmental issues. Next personal steps might be refusing plastic clothes bags at dry cleaners, asking a supermarket to unwrap cling-filmed cheese into another container, and writing to supermarkets and other suppliers. The author closed his account with a print supplier because of their use of bubble wrap, and in Stuttgart found cherry tomatoes in purely cardboard containers and sent the local supermarkets the picture. We can all do our bit.",
    ].join("\n\n"),
    provenance: {
      sourceSlug: "end-plastic-soup",
      sourceUrl: PLASTIC_PAGE,
      sourceDate: FAYRE_CAPTURED,
      attribution:
        "Chris Davies, Club Environment Lead, Kimbolton Country Fayre website (kimboltoncountryfayre.com/end-plastic-soup/), captured 4 December 2026",
      wpSourceId: 1521,
    },
    impactAmount: null,
    editorialNotes:
      "Author writes in first person as club Environment Lead; confirm Chris Davies still holds the role and approves publication under his name. Migration target per PLAN §5: /our-work/environment/end-plastic-soup with approved permanent redirect from /end-plastic-soup/.",
  },
  {
    title: "RYLA — Rotary Young Leadership Awards",
    slug: "ryla",
    summary:
      "Nominations open for the Rotary Young Leader Awards week at Grafham Water Centre, 21–28 August 2027, sponsored in full by the club.",
    body: [
      "Kimbolton Castle Rotary Club is actively seeking nominations for young people to take part in the Rotary Young Leadership Award week at Grafham Water Centre in August 2027.",
      "The week is for young people aged 18 to 26 from a very wide range of backgrounds and with very different personalities. The 2027 RYLA will be held 21 to 28 August 2027. The successful candidate(s) will be sponsored by Kimbolton Castle Rotary Club, who will pay the full course fee.",
      "If you are potentially interested in RYLA 2027, please make first contact with Eric Joyce at kimboltoncastlerotaryclub@gmail.com.",
      "Kimbolton Castle Rotary Club Charitable Trust is a Charitable Incorporated Organisation, registered charity no. 1202957.",
    ].join("\n\n"),
    provenance: {
      sourceSlug: "ryla",
      sourceUrl: RYLA_PAGE,
      sourceDate: FAYRE_CAPTURED,
      attribution: CLUB_ATTRIBUTION,
      wpSourceId: 2842,
    },
    impactAmount: null,
    editorialNotes:
      "Migration target per PLAN §5: /our-work/youth/ryla with approved permanent redirect from /ryla/. Confirm Eric Joyce remains the contact and that the 2027 dates still hold before publishing.",
  },
  {
    title: "Youth activities — competitions and Young Environmentalist",
    slug: "youth-activities",
    summary:
      "Young Writer, Young Artist and Young Photographic competitions, and District 1070 Young Environmentalist results for 2026.",
    body: [
      "In March 2026 three local young people became winners of the club's Young Writer, Young Artist and Young Photographer competitions. The Young Writer was Alice Donahue, a year 5 student at Kimbolton Primary Academy, who wrote an original fairy story featuring a very joyful duck. The colourful painting was by Aaron Ataman, a year 6 student, and the dog photo entry was by young Zak Mikulin.",
      "As a result of their efforts and passion to improve the natural environment, Little Staughton Brownies won the Rotary District 1070 Young Environmentalist under-10 group competition and were awarded the EAGLES Youth Achievement Award at Kimbolton Castle on 30 May 2026. Kimbolton School's team won the Intermediate Group competition and go forward to the National Finals.",
      "The club also actively invites nominations for a young person aged 18 to 26 to take part in the Rotary Young Leader Awards week held in August at Grafham Water Centre (see RYLA).",
    ].join("\n\n"),
    provenance: {
      sourceSlug: "kimbolton-castle-rotary-club",
      sourceUrl: CLUB_PAGE,
      sourceDate: FAYRE_CAPTURED,
      attribution: CLUB_ATTRIBUTION,
      wpSourceId: 927,
    },
    impactAmount: null,
    editorialNotes:
      "Children's names appear in the source; apply safeguarding policy and approvals before publishing identifying detail (PLAN §5). Source spells 'Young Photgrapher'; normalised to 'Young Photographer' here — confirm the competition's official name.",
  },
  {
    title: "Grafham Water Sailability",
    slug: "sailability",
    summary:
      "Club support for sailing by disabled people at Grafham Water, funded by the Country Fayre.",
    body: [
      "Every year the Rotary District hosts a week of adventure and personal development for youngsters 18+ at Grafham Water Centre. In 2026 fifty young people took part, including a young man from Kimbolton funded by KCRC; the 2026 team got to grips with dinghy sailing for the first time.",
      "Continuing the sailing theme, funds generated by the annual Country Fayre have allowed Kimbolton Castle Rotary Club to give financial and hands-on help to enable people with disabilities to enjoy the thrill of sailing at Grafham Water.",
    ].join("\n\n"),
    provenance: {
      sourceSlug: "causes-supported",
      sourceUrl: CAUSES_PAGE,
      sourceDate: FAYRE_CAPTURED,
      attribution: CAUSES_ATTRIBUTION,
      wpSourceId: 1143,
    },
    impactAmount: null,
  },
  {
    title: "Calvert Trust outdoor adventures",
    slug: "calvert-trust",
    summary:
      "Support for local young people with disabilities at the Calvert Trust Adventure Centre near Keswick.",
    body: [
      "The club supports adventures for local young people with disabilities. In addition to local challenges like Sailability, it utilises the Calvert Trust Adventure Centre near Keswick in the Lake District. Most recent years have seen at least one local youngster take part in these Outward Bound type activities for disabled youngsters.",
    ].join("\n\n"),
    provenance: {
      sourceSlug: "causes-supported",
      sourceUrl: CAUSES_PAGE,
      sourceDate: FAYRE_CAPTURED,
      attribution: CAUSES_ATTRIBUTION,
      wpSourceId: 1143,
    },
    impactAmount: null,
  },
  {
    title: "Scouts, Guides and Rainbows",
    slug: "scouts-guides-rainbows",
    summary:
      "Fayre-funded tents and equipment for local Scouting groups, and support for a Bedfordshire Jamboree trip.",
    body: [
      "Some of the money from the 2025 Country Fayre was used to buy tents and other equipment for local Guides, Scouts and Rainbows groups in Kimbolton and Great Staughton. The tents have now been purchased and one or more of them were on display at the Country Fayre. In return, Guides and Scouts have given tremendous assistance at the Fayre in important roles like environmental supervision.",
      "In February 2026, local Scout Ellen gave an inspiring talk to the club about her experiences at the International Scout Jamboree held near Seol in South Korea the previous year. Kimbolton Castle Rotary Club contributed to the costs of several Bedfordshire Scouts attending this youth event. Ellen was pictured with the club's youth coordinator, Rotarian Richard Marriott.",
    ].join("\n\n"),
    provenance: {
      sourceSlug: "causes-supported",
      sourceUrl: CAUSES_PAGE,
      sourceDate: FAYRE_CAPTURED,
      attribution: CAUSES_ATTRIBUTION,
      wpSourceId: 1143,
    },
    impactAmount: null,
    editorialNotes:
      "Source says 'last year's Country Fayre' and 'last February' relative to a 2026 capture; read as 2025 Fayre and February 2026. Confirm before publishing.",
  },
  {
    title: "Zambia school and ShelterBox",
    slug: "zambia-school-shelterbox",
    summary:
      "Club funding for a rural Zambian school and support for the UK Rotary charity ShelterBox.",
    body: [
      "One of the Rotary International projects supported by Kimbolton Castle Rotary Club is a school in the heart of rural Zambia. The club has given funding for this school, run by a lady Rotarian who lives nearby, for several recent years.",
      "Kimbolton Castle Rotary Club is proud to support ShelterBox, a UK Rotary charity providing emergency accommodation in disaster areas throughout the world. Local Rotarian Elaine has sampled the comforts available to victims of earthquakes, floods and other disasters.",
    ].join("\n\n"),
    provenance: {
      sourceSlug: "causes-supported",
      sourceUrl: CAUSES_PAGE,
      sourceDate: FAYRE_CAPTURED,
      attribution: CAUSES_ATTRIBUTION,
      wpSourceId: 1143,
    },
    impactAmount: null,
    editorialNotes:
      "Source names no school, amount or year; do not invent. Verify against official trustee records before publishing any figure (PLAN §5).",
  },
  {
    title: "District Quiz Champions 2025",
    slug: "district-quiz-champions",
    summary:
      "The club team won the Rotary District Quiz in April 2025 at Peterborough Milton Golf Club.",
    body: [
      "In April 2025 the club's team achieved success by winning the highly competitive Rotary District Quiz. The shield was presented at the culmination of a closely fought final at Peterborough Milton Golf Club on 9 April 2025. KCRC President 2024–2025 Bryony Doughty held the shield, joined by the quiz organiser.",
      "The Kimbolton Castle team comprised Alison Newell, Bryony Doughty, Natalie Doughty and Eric Joyce.",
      "Kimbolton Castle Rotary Club Charitable Trust is a Charitable Incorporated Organisation, registered charity no. 1202957.",
    ].join("\n\n"),
    provenance: {
      sourceSlug: "district-quiz-champions",
      sourceUrl: QUIZ_PAGE,
      sourceDate: FAYRE_CAPTURED,
      attribution: CLUB_ATTRIBUTION,
      wpSourceId: 2074,
    },
    impactAmount: null,
    editorialNotes:
      "Migration target per PLAN §5: /news/district-quiz-champions with approved permanent redirect from /district-quiz-champions/.",
  },
  {
    title: "Charter nights and dinners",
    slug: "charter-nights",
    summary:
      "The club's annual Charter Night dinners, 2023–2025, and the Alex Tudor charter night of 28 May 2026.",
    body: [
      "In addition to its fundraising activities, Kimbolton Castle Rotary Club has a vibrant social life. A highlight of the Rotary year is the Charter Night Dinner, effectively the club's birthday party.",
      "The 2023 Charter Night was held at Grafham Water Sailing Club. The 2024 Charter Night was held in the state rooms of the club's spiritual home, Kimbolton Castle, where Maestro Mark gave the KCRC team directions for a lively and rousing percussion display. For the 2025 Charter Night the club moved to the function suite at Brampton Park Golf Club; the group picture on the clubhouse terrace shows then President Bryony in the centre.",
      "England cricketer Alex Tudor gave a fascinating talk to the club's Charter Night at Kimbolton Castle on 28 May 2026. The audience of 48 Rotarians and guests was captivated by Alex Tudor's life and career highlights.",
      "The charter night is a rare opportunity to wear black tie or posh frocks; otherwise the club's Rotary dress code is distinctly casual.",
    ].join("\n\n"),
    provenance: {
      sourceSlug: "kimbolton-castle-rotary-club",
      sourceUrl: CLUB_PAGE,
      sourceDate: FAYRE_CAPTURED,
      attribution: CLUB_ATTRIBUTION,
      wpSourceId: 927,
    },
    impactAmount: null,
  },
  {
    title: "Burns Night",
    slug: "burns-night",
    summary:
      "The club's Burns Night dinner tradition, with haggis cutting and piper.",
    body: [
      "The club holds an annual Burns Night dinner. At a recent Burns Night, then President Eric sliced the haggis, with the piper standing by.",
    ].join("\n\n"),
    provenance: {
      sourceSlug: "kimbolton-castle-rotary-club",
      sourceUrl: CLUB_PAGE,
      sourceDate: FAYRE_CAPTURED,
      attribution: CLUB_ATTRIBUTION,
      wpSourceId: 927,
    },
    impactAmount: null,
    editorialNotes:
      "Source gives no year for the pictured Burns Night; do not invent one.",
  },
];