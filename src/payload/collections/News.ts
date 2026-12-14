import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";
import {
  categoriesField,
  publishedAtField,
  richTextField,
  seoField,
  slugField,
  statusField,
  summaryField,
} from "../fields";
import { deleteRevalidate, publishRevalidate } from "../hooks/revalidate";
import { enforceMediaRights, enforcePublishRole } from "../hooks/publish-guard";

/**
 * News (PLAN §5): first-party club articles. Slug, title, summary, rich
 * content, image, author/attribution, date, categories, project
 * relationships, status, SEO. Draft/review/publish with audit trail.
 */
export const News: CollectionConfig = {
  slug: "news",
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
    summaryField,
    richTextField("content"),
    { name: "image", type: "upload", relationTo: "media" },
    {
      name: "author",
      type: "text",
      admin: { description: "Author or attribution, e.g. club member or external source." },
    },
    {
      name: "publishedDate",
      type: "date",
      required: true,
      admin: { date: { pickerAppearance: "dayAndTime" } },
    },
    categoriesField,
    { name: "projects", type: "relationship", relationTo: "projects", hasMany: true },
    statusField,
    publishedAtField,
    seoField,
  ],
};