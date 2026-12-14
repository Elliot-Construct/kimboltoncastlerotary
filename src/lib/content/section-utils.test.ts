import { describe, expect, it } from "vitest";
import { hasContent } from "./section-utils";

describe("hasContent", () => {
  it("is false for no arguments", () => {
    expect(hasContent()).toBe(false);
  });

  it("treats null, undefined, blank strings and empty arrays as empty", () => {
    expect(hasContent(null)).toBe(false);
    expect(hasContent(undefined)).toBe(false);
    expect(hasContent("")).toBe(false);
    expect(hasContent("   ")).toBe(false);
    expect(hasContent([])).toBe(false);
    expect(hasContent(null, "", [], undefined)).toBe(false);
  });

  it("is true when any item carries content", () => {
    expect(hasContent([], null, "text")).toBe(true);
    expect(hasContent([1])).toBe(true);
    expect(hasContent(0)).toBe(true);
    expect(hasContent(false)).toBe(true);
  });
});