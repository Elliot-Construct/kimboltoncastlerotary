import type { CollectionConfig } from "payload";
import { asRoleCarrier, ROLES } from "../access";

/**
 * Auth collection for the Payload admin. Extended in W2-cms with the
 * PLAN §5 editorial roles; individual accounts with MFA/SSO or a
 * documented equivalent are used in production.
 */
export const Users: CollectionConfig = {
  slug: "users",
  auth: {
    // W5G §14.2 session controls: short-lived tokens, login throttling
    // with lockout, and SameSite=Strict cookies. MFA is not available in
    // Payload 3 core — the gap is documented in docs/review/W5-REMEDIATION.md.
    tokenExpiration: 60 * 60, // 1 hour (Payload default is 2)
    maxLoginAttempts: 5,
    lockTime: 15 * 60, // seconds
    cookies: {
      sameSite: "Strict",
      secure: process.env.NODE_ENV === "production",
    },
  },
  admin: {
    useAsTitle: "email",
    group: "Administration",
  },
  access: {
    // W3 security #2: anonymous clients must not enumerate users; only
    // authenticated editors may read the collection. W5G §14.2: the admin
    // surface (create/update/delete of users) is administrator-only.
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) =>
      asRoleCarrier(req.user)?.roles?.includes("administrator") ?? false,
    update: ({ req }) =>
      asRoleCarrier(req.user)?.roles?.includes("administrator") ?? false,
    delete: ({ req }) =>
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