import { describe, expect, it } from "vitest";
import { contactSchema, fieldErrors, joinSchema, volunteerSchema } from "./schemas";
import { checkRateLimit, resetRateLimits } from "./rate-limit";
import { isSameOrigin } from "./origin";

describe("joinSchema", () => {
  it("accepts a valid visit enquiry", () => {
    const result = joinSchema.safeParse({
      name: "Ada Lovelace",
      email: "ada@example.com",
      interest: "visit",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a missing email with a user-facing message", () => {
    const result = joinSchema.safeParse({ name: "Ada" });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = fieldErrors(result.error);
      expect(errors.email).toBeDefined();
      expect(errors.email).not.toContain("zod");
    }
  });

  it("rejects an unknown interest value", () => {
    const result = joinSchema.safeParse({
      name: "Ada",
      email: "ada@example.com",
      interest: "fly",
    });
    expect(result.success).toBe(false);
  });
});

describe("contactSchema", () => {
  it("requires a message of at least 10 characters", () => {
    const result = contactSchema.safeParse({
      name: "Ada",
      email: "ada@example.com",
      message: "hi",
    });
    expect(result.success).toBe(false);
  });

  it("caps message length", () => {
    const result = contactSchema.safeParse({
      name: "Ada",
      email: "ada@example.com",
      message: "x".repeat(4001),
    });
    expect(result.success).toBe(false);
  });
});

describe("volunteerSchema", () => {
  it("accepts a full enquiry", () => {
    const result = volunteerSchema.safeParse({
      name: "Grace Hopper",
      email: "grace@example.com",
      interests: "pond digs",
      message: "I'd like to help with the River Kym pond maintenance.",
    });
    expect(result.success).toBe(true);
  });
});

describe("rate limiter", () => {
  it("allows up to the cap then blocks with a retry window", () => {
    resetRateLimits();
    const key = "contact:1.2.3.4";
    const now = 1_000_000;
    for (let i = 0; i < 5; i++) {
      expect(checkRateLimit(key, now + i).ok).toBe(true);
    }
    const blocked = checkRateLimit(key, now + 6);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });

  it("separates keys", () => {
    resetRateLimits();
    expect(checkRateLimit("join:a", 0).ok).toBe(true);
    expect(checkRateLimit("join:b", 0).ok).toBe(true);
  });
});

describe("origin check", () => {
  it("accepts a matching origin", () => {
    expect(isSameOrigin("https://example.com/path", "example.com")).toBe(true);
  });

  it("rejects a foreign origin, missing values, and garbage", () => {
    expect(isSameOrigin("https://evil.com", "example.com")).toBe(false);
    expect(isSameOrigin(null, "example.com")).toBe(false);
    expect(isSameOrigin("https://example.com", null)).toBe(false);
    expect(isSameOrigin("not a url", "example.com")).toBe(false);
  });
});