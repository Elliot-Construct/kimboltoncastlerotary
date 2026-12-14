import { describe, expect, it } from "vitest";
import {
  EVENTS,
  NEWS,
  PROJECTS,
  getEvent,
  getProject,
  newsBySource,
  pastEvents,
  projectsByCategory,
  upcomingEvents,
} from "./data";
import { formatDate, todayIso } from "../format";

describe("content helpers", () => {
  it("finds projects by category and slug", () => {
    expect(getProject("environment", "end-plastic-soup")?.title).toBe(
      "End Plastic Soup",
    );
    expect(projectsByCategory("youth").length).toBeGreaterThan(0);
    expect(getProject("community", "nope")).toBeUndefined();
  });

  it("sorts news by date and filters by source", () => {
    const all = newsBySource("all");
    expect(all.length).toBe(NEWS.length);
    for (let i = 1; i < all.length; i++) {
      expect(all[i]!.publishedAt <= all[i - 1]!.publishedAt).toBe(true);
    }
    expect(newsBySource("club").every((n) => n.source === "club")).toBe(true);
    expect(newsBySource("district").every((n) => n.source === "district")).toBe(true);
  });

  it("splits events around today", () => {
    const today = todayIso();
    expect(upcomingEvents(today).every((e) => e.startsAt >= today)).toBe(true);
    expect(pastEvents(today).every((e) => e.startsAt < today)).toBe(true);
    expect(upcomingEvents(today).length + pastEvents(today).length).toBe(
      EVENTS.length,
    );
  });

  it("finds events by slug", () => {
    expect(getEvent("country-fayre-2027")?.category).toBe("fundraiser");
    expect(getEvent("nope")).toBeUndefined();
  });

  it("every project slug is unique within its category", () => {
    const keys = PROJECTS.map((p) => `${p.category}/${p.slug}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("formatDate", () => {
  it("formats ISO dates in UK style", () => {
    expect(formatDate("2027-01-25")).toBe("25 January 2027");
  });

  it("passes through unparseable input", () => {
    expect(formatDate("not-a-date")).toBe("not-a-date");
  });
});