import type { CollectionConfig } from "payload";

/**
 * Auth collection for the Payload admin. Minimal for the C02 spike;
 * W2-cms extends roles/fields per PLAN §5.
 */
export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  admin: {
    useAsTitle: "email",
  },
  fields: [
    {
      name: "name",
      type: "text",
    },
  ],
};