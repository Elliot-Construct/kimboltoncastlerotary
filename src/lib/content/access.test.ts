import { describe, expect, it } from "vitest";

import {
  getNewsBySlug,
  getPeople,
  getProjectBySlug,
  getPublicEvents,
  getPublishedNews,
  getPublishedProjects,
  getSiteSettings,
} from "./access";
import { NEWS, PROJECTS } from "./data";

/**
 * Contract tests for the W5BD ↔ W5E access layer: signatures stay stable and
 * the static implementations mirror the seed data until W5E swaps them.
 */
describe("content access layer", () => {
  it("getPublishedNews returns every seed story, newest first", async () => {
    const news = await getPublishedNews();
    expect(news).toHaveLength(NEWS.length);
    for (let i = 1; i < news.length; i += 1) {
      expect(news[i - 1]!.publishedAt >= news[i]!.publishedAt).toBe(true);
    }
  });

  it("getNewsBySlug finds by slug and misses cleanly", async () => {
    const item = await getNewsBySlug("district-quiz-champions");
    expect(item?.title).toBe("District quiz champions");
    expect(await getNewsBySlug("no-such-slug")).toBeUndefined();
  });

  it("getPublishedProjects returns every seed project", async () => {
    expect(await getPublishedProjects()).toHaveLength(PROJECTS.length);
  });

  it("getProjectBySlug finds by slug across categories", async () => {
    const project = await getProjectBySlug("ryla");
    expect(project?.category).toBe("youth");
    expect(await getProjectBySlug("no-such-slug")).toBeUndefined();
  });

  it("getPublicEvents returns events soonest first", async () => {
    const events = await getPublicEvents();
    expect(events.length).toBeGreaterThan(0);
    for (let i = 1; i < events.length; i += 1) {
      expect(events[i - 1]!.startsAt <= events[i]!.startsAt).toBe(true);
    }
  });

  it("getSiteSettings exposes the verified 2026 impact figure only", async () => {
    const settings = await getSiteSettings();
    expect(settings.impact.value).toBe(30);
    expect(settings.impact.prefix).toBe("£");
    expect(settings.impact.suffix).toBe("k+");
    expect(settings.impact.year).toBe("2026");
    expect(settings.charity.registeredCharityNumber).toBe("1202957");
  });

  it("getPeople returns the approved officer list", async () => {
    const people = await getPeople();
    expect(people.map((p) => p.role)).toContain("President");
  });
});