import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";
import { publishedAtField, slugField, statusField } from "../fields";
import { deleteRevalidate, publishRevalidate } from "../hooks/revalidate";
import { enforceMediaRights, enforcePublishRole } from "../hooks/publish-guard";

/**
 * Impact / beneficiaries (PLAN §5): name, description, year, verified
 * amount and currency, fund/source, evidence reference and approval.
 * Trustees approve financial publishing.
 */
export const Impact: CollectionConfig = {
  slug: "impact",
  admin: { useAsTitle: "name", group: "Content" },
  versions: { drafts: true },
  access: contentAccess({
    createRoles: ["administrator", "trustee", "publisher"],
    updateRoles: ["administrator", "trustee", "publisher", "reviewer"],
    deleteRoles: ["administrator"],
  }),
  hooks: {
    beforeValidate: [enforcePublishRole, enforceMediaRights],
    afterChange: [publishRevalidate],
    afterDelete: [deleteRevalidate],
  },
  fields: [
    slugField,
    { name: "name", type: "text", required: true },
    { name: "description", type: "textarea", required: true },
    { name: "year", type: "number", required: true },
    { name: "amount", type: "number" },
    {
      name: "currency",
      type: "select",
      options: ["GBP", "EUR", "USD", "other"],
      defaultValue: "GBP",
      admin: { condition: (data) => Boolean(data?.amount) },
    },
    { name: "fundSource", type: "text" },
    {
      name: "evidenceReference",
      type: "text",
      admin: { description: "Reference to verified evidence (report page, register entry)." },
    },
    {
      name: "approved",
      type: "checkbox",
      required: true,
      defaultValue: false,
      admin: { description: "Trustee approval for publishing this figure." },
    },
    statusField,
    publishedAtField,
  ],
};