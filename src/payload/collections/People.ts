import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";
import { publishedAtField, slugField, statusField } from "../fields";
import { deleteRevalidate, publishRevalidate } from "../hooks/revalidate";
import { enforceMediaRights, enforcePublishRole } from "../hooks/publish-guard";

/**
 * People (PLAN §5): approved public name, role, term, optional
 * biography/photo and publication permission. Only consented profiles
 * are published.
 */
export const People: CollectionConfig = {
  slug: "people",
  admin: { useAsTitle: "name", group: "Content" },
  versions: { drafts: true },
  access: contentAccess({
    createRoles: ["administrator", "publisher"],
    updateRoles: ["administrator", "publisher", "reviewer"],
  }),
  hooks: {
    beforeValidate: [enforcePublishRole, enforceMediaRights],
    afterChange: [publishRevalidate],
    afterDelete: [deleteRevalidate],
  },
  fields: [
    slugField,
    { name: "name", type: "text", required: true },
    { name: "role", type: "text", required: true },
    { name: "term", type: "text", admin: { description: "e.g. President 2026–27." } },
    { name: "biography", type: "textarea" },
    { name: "photo", type: "upload", relationTo: "media" },
    {
      name: "publicationPermission",
      type: "checkbox",
      required: true,
      defaultValue: false,
      admin: { description: "Member has consented to appear on the public site." },
    },
    statusField,
    publishedAtField,
  ],
};