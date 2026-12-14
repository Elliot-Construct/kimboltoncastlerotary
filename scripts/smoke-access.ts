import {
  getNewsBySlug,
  getPublishedNews,
  getPublicEvents,
  getProjectBySlug,
  getSiteSettings,
  getPeople,
} from "../src/lib/content/access";

async function main() {
  const n = await getNewsBySlug("w5e-smoke-news");
  console.log("news:", n && n.title);
  const list = await getPublishedNews();
  console.log("list count:", list.length);
  const p = await getProjectBySlug("w5e-smoke-project");
  console.log("project:", p && p.title);
  const e = await getPublicEvents();
  console.log("events:", e.length, e.map((x) => x.slug).join(","));
  const s = await getSiteSettings();
  console.log("settings tagline:", s.tagline);
  const people = await getPeople();
  console.log("people:", people.length);
}

main().catch((e) => {
  console.error("FAILED:", e);
  process.exit(1);
});