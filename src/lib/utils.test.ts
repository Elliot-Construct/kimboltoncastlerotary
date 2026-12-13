import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("merges conflicting tailwind classes, last wins", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
  });

  it("joins conditional classes", () => {
    expect(cn("base", false && "hidden", "extra")).toBe("base extra");
  });
});