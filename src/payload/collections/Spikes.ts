import type { CollectionConfig } from "payload";

/**
 * C02 spike collection: proves Payload 3.96 + PostgreSQL 16 boots inside
 * the Next 16.5 app and the admin renders against it.
 */
export const Spikes: CollectionConfig = {
  slug: "spikes",
  admin: {
    useAsTitle: "title",
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
    },
    {
      name: "notes",
      type: "text",
    },
  ],
};