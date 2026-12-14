import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";
import {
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
 * Projects (PLAN §5): project directory with category, dates, lifecycle
 * status, outcomes, location, partners, media and supporting evidence.
 */
export const Projects: CollectionConfig = {
  slug: "projects",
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
      name: "category",
      type: "select",
      required: true,
      options: ["community", "youth", "environment", "international"],
    },
    { name: "startDate", type: "date" },
    { name: "endDate", type: "date" },
    {
      name: "projectStatus",
      type: "select",
      required: true,
      defaultValue: "planned",
      options: ["planned", "active", "completed", "archived"],
      admin: { position: "sidebar" },
    },
    summaryField,
    richTextField("outcomes"),
    { name: "location", type: "text" },
    { name: "partners", type: "text", hasMany: true },
    { name: "media", type: "upload", relationTo: "media", hasMany: true },
    {
      name: "evidence",
      type: "textarea",
      admin: { description: "Supporting evidence references (links, documents, figures)." },
    },
    statusField,
    publishedAtField,
    seoField,
  ],
};