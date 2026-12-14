import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";
import { publishedAtField, slugField, statusField } from "../fields";
import { deleteRevalidate, publishRevalidate } from "../hooks/revalidate";
import { enforceMediaRights, enforcePublishRole } from "../hooks/publish-guard";

/**
 * Opportunities (PLAN §5): membership, volunteering and support
 * pathways — type, summary, eligibility, deadline, approved
 * contact/action and open/closed status.
 */
export const Opportunities: CollectionConfig = {
  slug: "opportunities",
  admin: { useAsTitle: "title", group: "Content" },
  versions: { drafts: true },
  access: contentAccess({
    createRoles: ["administrator", "publisher", "contributor"],
    updateRoles: ["administrator", "publisher", "contributor", "reviewer"],
  }),
  hooks: {
    beforeValidate: [enforcePublishRole, enforceMediaRights],
    afterChange: [publishRevalidate],
    afterDelete: [deleteRevalidate],
  },
  fields: [
    slugField,
    { name: "title", type: "text", required: true },
    {
      name: "type",
      type: "select",
      required: true,
      options: ["membership", "volunteering", "support", "other"],
    },
    { name: "summary", type: "textarea", required: true },
    { name: "eligibility", type: "textarea" },
    {
      name: "deadline",
      type: "date",
      admin: { date: { pickerAppearance: "dayOnly" } },
    },
    {
      name: "contactAction",
      type: "text",
      admin: { description: "Approved contact route or action, e.g. /contact or mailto." },
    },
    {
      name: "openStatus",
      type: "select",
      required: true,
      defaultValue: "open",
      options: ["open", "closed"],
      admin: { position: "sidebar" },
    },
    statusField,
    publishedAtField,
  ],
};