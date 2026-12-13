import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";

/**
 * ImportedItems (PLAN §5/§6): normalised external feed items. Untrusted
 * input — metadata and licensed assets only; moderation state controls
 * whether an item is visible on the public news hub.
 */
export const ImportedItems: CollectionConfig = {
  slug: "imported-items",
  admin: { useAsTitle: "title", group: "Integrations" },
  access: contentAccess({
    createRoles: ["administrator", "publisher"],
    updateRoles: ["administrator", "publisher", "reviewer"],
    deleteRoles: ["administrator"],
  }),
  fields: [
    { name: "source", type: "relationship", relationTo: "sources", required: true },
    {
      name: "feedSource",
      type: "text",
      required: true,
      admin: { description: "Feed source id (schema.ts FEED_SOURCES); upsert key with externalId." },
    },
    {
      name: "externalId",
      type: "text",
      required: true,
      admin: { description: "Stable id from the source; upsert key with source." },
    },
    {
      name: "canonicalUrl",
      type: "text",
      required: true,
      admin: { description: "Canonical original URL; link out, never republish fully." },
    },
    { name: "title", type: "text", required: true },
    { name: "excerpt", type: "textarea", admin: { description: "Permitted brief excerpt only." } },
    { name: "authorCredit", type: "text" },
    { name: "publishedAtSource", type: "date" },
    { name: "fetchedAt", type: "date" },
    { name: "categories", type: "text", hasMany: true },
    { name: "imageUrl", type: "text" },
    { name: "imageRights", type: "text" },
    {
      name: "visibility",
      type: "select",
      required: true,
      defaultValue: "review",
      options: ["public", "review", "hidden"],
      admin: { position: "sidebar" },
    },
    { name: "expiryDate", type: "date" },
    {
      name: "moderationState",
      type: "select",
      required: true,
      defaultValue: "review",
      options: ["review", "approved", "hidden"],
      admin: { position: "sidebar" },
    },
    {
      name: "isEvent",
      type: "checkbox",
      defaultValue: false,
      admin: { description: "Imported calendar item." },
    },
    {
      name: "uid",
      type: "text",
      admin: { condition: (data) => Boolean(data?.isEvent), description: "iCalendar UID." },
    },
    // Ingestion metadata (W3 blocker 3: durable feed store). The
    // PayloadFeedStore upserts by feedSource+externalId and keeps these in
    // sync so a restart can rehydrate the read-through cache.
    { name: "contentHash", type: "text", admin: { readOnly: true } },
    { name: "revision", type: "number", defaultValue: 0, admin: { readOnly: true } },
    { name: "firstSeenAt", type: "date", admin: { readOnly: true } },
    { name: "lastSeenAt", type: "date", admin: { readOnly: true } },
  ],
};