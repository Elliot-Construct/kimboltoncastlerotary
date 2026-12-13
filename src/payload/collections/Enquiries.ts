import type { CollectionConfig } from "payload";
import { asRoleCarrier, hasRole } from "../access";

/**
 * Enquiries (PLAN §5): minimal membership/volunteer/contact form
 * submissions. Public create; editor-only read; retention and consent
 * record kept with the enquiry. Status tracks handling.
 */
export const Enquiries: CollectionConfig = {
  slug: "enquiries",
  admin: {
    useAsTitle: "name",
    group: "Content",
    defaultColumns: ["name", "email", "purpose", "status", "createdAt"],
  },
  versions: true,
  access: {
    create: () => true,
    read: ({ req }) => hasRole(asRoleCarrier(req.user), "administrator", "publisher", "reviewer"),
    update: ({ req }) => hasRole(asRoleCarrier(req.user), "administrator", "publisher"),
    delete: ({ req }) => hasRole(asRoleCarrier(req.user), "administrator"),
  },
  fields: [
    {
      name: "purpose",
      type: "select",
      required: true,
      options: ["membership", "volunteer", "contact", "support"],
    },
    { name: "name", type: "text", required: true },
    { name: "email", type: "email", required: true },
    { name: "message", type: "textarea", required: true },
    {
      name: "consentRecord",
      type: "textarea",
      admin: { description: "Privacy notice shown and consent given, recorded verbatim." },
    },
    {
      name: "retentionNote",
      type: "text",
      admin: { description: "Retention/deletion basis for this enquiry." },
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "new",
      options: ["new", "read", "replied", "archived"],
      admin: { position: "sidebar" },
    },
  ],
};