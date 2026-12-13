import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";

/**
 * External sources registry (PLAN §6): validated endpoint, owner,
 * format, scope, permission/terms, refresh interval, last check,
 * status and fallback. Approved sources and rules may auto-publish;
 * unknown sources go to review.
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
    { name: "scope", type: "textarea" },
    {
      name: "permissionTerms",
      type: "textarea",
      admin: { description: "Attribution/usage terms agreed with the publisher." },
    },
    {
      name: "refreshIntervalMinutes",
      type: "number",
      defaultValue: 60,
      admin: { description: "Ingestion cadence in minutes." },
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