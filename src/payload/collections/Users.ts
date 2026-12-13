import type { CollectionConfig } from "payload";
import { asRoleCarrier, ROLES } from "../access";

/**
 * Auth collection for the Payload admin. Extended in W2-cms with the
 * PLAN §5 editorial roles; individual accounts with MFA/SSO or a
 * documented equivalent are used in production.
 */
export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  admin: {
    useAsTitle: "email",
    group: "Administration",
  },
  access: {
    // W3 security #2: anonymous clients must not enumerate users; only
    // authenticated editors may read the collection.
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) =>
      asRoleCarrier(req.user)?.roles?.includes("administrator") ?? false,
  },
  fields: [
    {
      name: "name",
      type: "text",
    },
    {
      name: "roles",
      type: "select",
      hasMany: true,
      required: true,
      defaultValue: ["contributor"],
      options: [...ROLES],
      admin: { description: "Least-privilege editorial roles (PLAN §5)." },
    },
  ],
};