import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";
import { publishedAtField, slugField, statusField } from "../fields";
import { deleteRevalidate, publishRevalidate } from "../hooks/revalidate";
import { enforceMediaRights, enforcePublishRole } from "../hooks/publish-guard";

/**
 * Reports (PLAN §5): annual reports and accessible documents — year,
 * title, document, summary and approved publication date.
 */
export const Reports: CollectionConfig = {
  slug: "reports",
  admin: { useAsTitle: "title", group: "Content" },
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
    { name: "year", type: "number", required: true },
    { name: "title", type: "text", required: true },
    {
      name: "document",
      type: "upload",
      relationTo: "media",
      admin: { description: "Accessible PDF or equivalent document." },
    },
    { name: "summary", type: "textarea" },
    {
      name: "publishedDate",
      type: "date",
      admin: { date: { pickerAppearance: "dayAndTime" } },
    },
    statusField,
    publishedAtField,
  ],
};