import type { FeedAdapter } from "./adapter";
import { createDistrictCalendarAdapter } from "./district-calendar-adapter";
import { FEED_ALLOWED_HOSTS } from "./http";
import { createRssAdapter } from "./rss-adapter";
import type { FeedSource } from "./schema";

/**
 * Config-driven feed sources (§13.3, PLAN §6). The worker used to hard-code
 * its source list; definitions now live in the Payload `sources` collection
 * and are merged over these defaults. The server-side host allowlist
 * (FEED_ALLOWED_HOSTS) stays independent of CMS fields: a Sources row whose
 * endpointUrl host is not allowlisted can never redirect fetching.
 */

export type SourceModeration = "review" | "auto-approve";

export interface SourceConfig {
  /** Feed source id (schema.ts FEED_SOURCES). */
  id: FeedSource;
  kind: "news" | "events";
  url: string;
  /** Enablement: disabled sources are not synced or published. */
  enabled: boolean;
  /** Auto-publish permission: approved items may publish without review. */
  autoPublish: boolean;
  /** Refresh cadence in minutes (Sources.refreshIntervalMinutes). */
  refreshIntervalMinutes: number;
  /** Attribution string shown with imported content. */
  attribution: string;
  /** Max excerpt characters carried from the source. */
  excerptLimit: number;
  /** Whether source images may be carried (and only with rights). */
  allowImages: boolean;
  /** Default moderation for imported items from this source. */
  moderation: SourceModeration;
  level: "district" | "gbi" | "international";
  format: string;
}

export const DEFAULT_SOURCE_CONFIGS: readonly SourceConfig[] = [
  {
    id: "rotary-international",
    kind: "news",
    url: "https://www.rotary.org/rss.xml",
    enabled: true,
    autoPublish: false,
    refreshIntervalMinutes: 60,
    attribution: "Rotary International",
    excerptLimit: 500,
    allowImages: false,
    moderation: "review",
    level: "international",
    format: "rss",
  },
  {
    id: "rotary-gbi",
    kind: "news",
    url: "https://www.rotarygbi.org/feed/",
    enabled: true,
    autoPublish: false,
    refreshIntervalMinutes: 60,
    attribution: "Rotary GB&I",
    excerptLimit: 500,
    allowImages: false,
    moderation: "review",
    level: "gbi",
    format: "rss",
  },
  {
    id: "district-1070-calendar",
    kind: "events",
    url: "https://rotary-ribi.org/districts/calendar.php?DistrictNo=1070",
    enabled: true,
    autoPublish: false,
    refreshIntervalMinutes: 360,
    attribution: "Rotary District 1070",
    excerptLimit: 500,
    allowImages: false,
    moderation: "review",
    level: "district",
    format: "ics",
  },
];

export const SOURCE_CONFIG_BY_ID: Record<string, SourceConfig> =
  Object.fromEntries(DEFAULT_SOURCE_CONFIGS.map((c) => [c.id, c]));

/** Server-side allowlist check, independent of any CMS field. */
export function hostAllowed(url: string): boolean {
  try {
    return FEED_ALLOWED_HOSTS.includes(new URL(url).hostname);
  } catch {
    return false;
  }
}

/**
 * Merge Payload `sources` rows over the defaults. Rows are matched by
 * feedSourceId (falling back to name); unknown ids are ignored (unknown
 * sources go to review, never auto-added). A CMS url whose host is not
 * allowlisted is rejected in favour of the default url.
 */
export function mergeSourceConfigs(docs: readonly unknown[]): SourceConfig[] {
  const rows = new Map<string, Record<string, unknown>>();
  for (const doc of docs) {
    if (!doc || typeof doc !== "object") continue;
    const row = doc as Record<string, unknown>;
    const id =
      typeof row.feedSourceId === "string" && row.feedSourceId
        ? row.feedSourceId
        : typeof row.name === "string"
          ? row.name
          : undefined;
    if (id) rows.set(id, row);
  }
  return DEFAULT_SOURCE_CONFIGS.map((config) => {
    const row = rows.get(config.id);
    if (!row) return { ...config };
    const status = typeof row.status === "string" ? row.status : "active";
    const enabled =
      row.enabled !== false && status !== "paused" && status !== "retired";
    const endpointUrl =
      typeof row.endpointUrl === "string" && hostAllowed(row.endpointUrl)
        ? row.endpointUrl
        : config.url;
    const refresh =
      typeof row.refreshIntervalMinutes === "number" &&
      row.refreshIntervalMinutes > 0
        ? row.refreshIntervalMinutes
        : config.refreshIntervalMinutes;
    return {
      ...config,
      url: endpointUrl,
      enabled,
      autoPublish: row.autoPublish === true,
      refreshIntervalMinutes: refresh,
      attribution:
        typeof row.attribution === "string" && row.attribution
          ? row.attribution
          : config.attribution,
      excerptLimit:
        typeof row.excerptLimit === "number" && row.excerptLimit > 0
          ? row.excerptLimit
          : config.excerptLimit,
      allowImages: row.allowImages === true,
      moderation: row.moderation === "auto-approve" ? "auto-approve" : "review",
    };
  });
}

/** Build adapters for enabled, allowlisted configs; disabled sources skip. */
export function buildAdaptersFromConfigs(configs: readonly SourceConfig[]): FeedAdapter[] {
  const adapters: FeedAdapter[] = [];
  for (const config of configs) {
    if (!config.enabled || !hostAllowed(config.url)) continue;
    adapters.push(
      config.kind === "events"
        ? createDistrictCalendarAdapter({ url: config.url })
        : createRssAdapter({ source: config.id, url: config.url }),
    );
  }
  return adapters;
}