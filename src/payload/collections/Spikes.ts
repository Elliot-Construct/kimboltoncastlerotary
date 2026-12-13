import type { CollectionConfig } from "payload";

/**
 * C02 spike collection: proves Payload 3.96 + PostgreSQL 16 boots inside
 * the Next 16.5 app and the admin renders against it.
 *
 * W3 security #10: the spike has no public operations — administrator
 * only — so anonymous clients cannot read/create/update/delete it.
 */
export const Spikes: CollectionConfig = {
  slug: "spikes",
  admin: {
    useAsTitle: "title",
    group: "Integrations",
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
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