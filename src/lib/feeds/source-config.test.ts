import { describe, expect, it } from "vitest";

import {
  DEFAULT_SOURCE_CONFIGS,
  buildAdaptersFromConfigs,
  hostAllowed,
  mergeSourceConfigs,
} from "./source-config";

describe("source config defaults (§13.3)", () => {
  it("registers the three known sources, all enabled", () => {
    expect(DEFAULT_SOURCE_CONFIGS).toHaveLength(3);
    for (const config of DEFAULT_SOURCE_CONFIGS) {
      expect(config.enabled).toBe(true);
      expect(hostAllowed(config.url)).toBe(true);
    }
  });

  it("carries attribution, cadence, excerpt/image limits and moderation", () => {
    const gbi = DEFAULT_SOURCE_CONFIGS.find((c) => c.id === "rotary-gbi")!;
    expect(gbi.attribution).toBeTruthy();
    expect(gbi.refreshIntervalMinutes).toBeGreaterThan(0);
    expect(gbi.excerptLimit).toBeGreaterThan(0);
    expect(gbi.allowImages).toBe(false);
    expect(gbi.moderation).toBe("review");
  });
});

describe("mergeSourceConfigs", () => {
  it("returns defaults when no CMS rows exist", () => {
    expect(mergeSourceConfigs([])).toEqual(DEFAULT_SOURCE_CONFIGS.map((c) => ({ ...c })));
  });

  it("applies enablement, auto-publish, cadence, attribution and moderation from rows", () => {
    const merged = mergeSourceConfigs([
      {
        feedSourceId: "rotary-gbi",
        name: "Rotary GB&I",
        enabled: false,
        status: "active",
        autoPublish: true,
        refreshIntervalMinutes: 30,
        attribution: "Rotary GB&I (approved terms)",
        excerptLimit: 280,
        allowImages: true,
        moderation: "auto-approve",
      },
    ]);
    const gbi = merged.find((c) => c.id === "rotary-gbi")!;
    expect(gbi.enabled).toBe(false);
    expect(gbi.autoPublish).toBe(true);
    expect(gbi.refreshIntervalMinutes).toBe(30);
    expect(gbi.attribution).toBe("Rotary GB&I (approved terms)");
    expect(gbi.excerptLimit).toBe(280);
    expect(gbi.allowImages).toBe(true);
    expect(gbi.moderation).toBe("auto-approve");
  });

  it("treats paused/retired status as disabled", () => {
    const merged = mergeSourceConfigs([
      { feedSourceId: "rotary-international", status: "paused" },
      { feedSourceId: "rotary-gbi", status: "retired", enabled: true },
    ]);
    expect(merged.find((c) => c.id === "rotary-international")!.enabled).toBe(false);
    expect(merged.find((c) => c.id == "rotary-gbi")!.enabled).toBe(false);
  });

  it("ignores unknown source ids (unknown sources go to review, never auto-added)", () => {
    const merged = mergeSourceConfigs([
      { feedSourceId: "some-new-source", enabled: true },
    ]);
    expect(merged).toHaveLength(DEFAULT_SOURCE_CONFIGS.length);
    expect(merged.some((c) => (c.id as string) === "some-new-source")).toBe(false);
  });

  it("matches rows by name when feedSourceId is absent", () => {
    const merged = mergeSourceConfigs([{ name: "rotary-gbi", enabled: false }]);
    expect(merged.find((c) => c.id === "rotary-gbi")!.enabled).toBe(false);
  });

  it("keeps the server-side allowlist independent of CMS fields", () => {
    // A CMS row pointing at a non-allowlisted host cannot redirect fetching.
    const merged = mergeSourceConfigs([
      { feedSourceId: "rotary-gbi", endpointUrl: "https://evil.example.com/feed" },
    ]);
    expect(merged.find((c) => c.id === "rotary-gbi")!.url).toBe(
      "https://www.rotarygbi.org/feed/",
    );
    expect(hostAllowed("https://evil.example.com/feed")).toBe(false);
  });
});

describe("buildAdaptersFromConfigs", () => {
  it("builds one adapter per enabled source", () => {
    const adapters = buildAdaptersFromConfigs(DEFAULT_SOURCE_CONFIGS);
    expect(adapters).toHaveLength(3);
    expect(adapters.map((a) => a.source).sort()).toEqual([
      "district-1070-calendar",
      "rotary-gbi",
      "rotary-international",
    ]);
  });

  it("skips disabled sources (paused sources stop publishing)", () => {
    const configs = mergeSourceConfigs([
      { feedSourceId: "rotary-gbi", status: "paused" },
    ]);
    const adapters = buildAdaptersFromConfigs(configs);
    expect(adapters.map((a) => a.source)).not.toContain("rotary-gbi");
    expect(adapters).toHaveLength(2);
  });
});