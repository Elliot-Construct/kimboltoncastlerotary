import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";

/**
 * External sources registry (PLAN §6, §13.3): validated endpoint, owner,
 * format, scope, permission/terms, refresh interval, last check,
 * status and fallback. The worker's source definitions are config-driven
 * from these rows (feedSourceId links a row to a schema FEED_SOURCES id);
 * enablement, auto-publish permission, attribution, excerpt/image limits
 * and default moderation are editorial controls here. The server-side
 * host allowlist (src/lib/feeds/http.ts) stays independent of these
 * fields: a row can never widen what the worker is allowed to fetch.
 */
export const Sources: CollectionConfig = {
  slug: "sources",
  admin: { useAsTitle: "name", group: "Integrations" },
  access: contentAccess({
    createRoles: ["administrator", "publisher"],
    updateRoles: ["administrator", "publisher"],
    deleteRoles: ["administrator"],
  }),
  fields: [
    { name: "name", type: "text", required: true },
    {
      name: "feedSourceId",
      type: "text",
      unique: true,
      admin: {
        description:
          "Schema feed source id (FEED_SOURCES) this row configures; falls back to name.",
      },
    },
    {
      name: "level",
      type: "select",
      required: true,
      options: ["district", "gbi", "international"],
      admin: { description: "District 1070, Rotary GB&I or Rotary International." },
    },
    {
      name: "endpointUrl",
      type: "text",
      required: true,
      admin: { description: "Validated RSS/Atom/ICS/API endpoint, not a discovery lead." },
    },
    { name: "owner", type: "text" },
    {
      name: "format",
      type: "select",
      required: true,
      options: ["rss", "atom", "ics", "api", "manual"],
    },
    {
      name: "kind",
      type: "select",
      required: true,
      defaultValue: "news",
      options: ["news", "events"],
      admin: { description: "What the adapter ingests from this source." },
    },
    { name: "scope", type: "textarea" },
    {
      name: "permissionTerms",
      type: "textarea",
      admin: { description: "Attribution/usage terms agreed with the publisher." },
    },
    {
      name: "attribution",
      type: "text",
      admin: { description: "Attribution string shown with imported content." },
    },
    {
      name: "refreshIntervalMinutes",
      type: "number",
      defaultValue: 60,
      admin: { description: "Ingestion cadence in minutes." },
    },
    {
      name: "enabled",
      type: "checkbox",
      defaultValue: true,
      admin: { description: "Enablement: unchecked sources are not synced or published." },
    },
    {
      name: "autoPublish",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description:
          "Auto-publish permission: approved items may publish without further review.",
      },
    },
    {
      name: "excerptLimit",
      type: "number",
      defaultValue: 500,
      admin: { description: "Max excerpt characters carried from this source." },
    },
    {
      name: "allowImages",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description:
          "May source images be carried? Only with recorded rights (imageRights).",
      },
    },
    {
      name: "moderation",
      type: "select",
      defaultValue: "review",
      options: ["review", "auto-approve"],
      admin: {
        description: "Default moderation for imported items from this source.",
        position: "sidebar",
      },
    },
    { name: "lastChecked", type: "date" },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "active",
      options: ["active", "paused", "retired"],
      admin: { position: "sidebar" },
    },
    {
      name: "fallbackNote",
      type: "textarea",
      admin: { description: "Documented manual-curation fallback when no feed is available." },
    },
  ],
};