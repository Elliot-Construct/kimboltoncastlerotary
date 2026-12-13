import { lexicalEditor } from "@payloadcms/richtext-lexical";
import type { Field, GroupField, TextareaField } from "payload";

/**
 * Shared field factories for content collections (PLAN §5).
 * All content uses draft/review/publish via `status` plus Payload drafts
 * (versions) for preview and audit trail.
 */

export function richTextField(name: string): Field {
  return { name, type: "richText", editor: lexicalEditor() };
}

export const statusField: Field = {
  name: "status",
  type: "select",
  required: true,
  defaultValue: "draft",
  options: ["draft", "review", "published"],
  admin: { position: "sidebar" },
};

export const publishedAtField: Field = {
  name: "publishedAt",
  type: "date",
  admin: {
    position: "sidebar",
    date: { pickerAppearance: "dayAndTime" },
    readOnly: true,
  },
};

export const slugField: Field = {
  name: "slug",
  type: "text",
  required: true,
  unique: true,
  admin: { position: "sidebar" },
};

export const summaryField: TextareaField = {
  name: "summary",
  type: "textarea",
  required: true,
  maxLength: 500,
};

export const seoField: GroupField = {
  name: "seo",
  type: "group",
  admin: {
    description: "Optional search-engine metadata; falls back to title/summary.",
  },
  fields: [
    { name: "title", type: "text", maxLength: 70 },
    { name: "description", type: "textarea", maxLength: 170 },
  ],
};

export const categoriesField: Field = {
  name: "categories",
  type: "text",
  hasMany: true,
  admin: { description: "Free-text topic tags, e.g. community, youth, environment." },
};