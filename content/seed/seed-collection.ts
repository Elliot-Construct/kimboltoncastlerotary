import type { CollectionConfig } from "payload";

/**
 * Seed target collection for W2-content.
 *
 * PLAN §5 "Site settings / pages" row, reduced to what migrated Fayre
 * content needs: title, slug, status, summary, body, provenance and an
 * optional verified impact amount. W2-cms owns the full CMS model; this
 * collection exists so the seed script can upsert migrated records
 * idempotently before the full collections land.
 */
export const SeedPages: CollectionConfig = {
  slug: "pages",
  admin: {
    useAsTitle: "title",
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
    },
    {
      name: "status",
      type: "select",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Review", value: "review" },
        { label: "Published", value: "publish" },
      ],
      defaultValue: "draft",
      required: true,
    },
    {
      name: "summary",
      type: "textarea",
    },
    {
      name: "body",
      type: "textarea",
      required: true,
    },
    {
      name: "provenance",
      type: "group",
      fields: [
        { name: "sourceSlug", type: "text", required: true },
        { name: "sourceUrl", type: "text", required: true },
        {
          name: "sourceDate",
          type: "text",
          admin: {
            description:
              "Date the source page was captured, not a publication date.",
          },
        },
        { name: "attribution", type: "text" },
        { name: "wpSourceId", type: "number" },
      ],
    },
    {
      name: "impactAmount",
      type: "number",
      admin: {
        description:
          "Verified impact amount only. Null until checked against official records (PLAN §5).",
      },
    },
    {
      name: "editorialNotes",
      type: "textarea",
      admin: {
        description: "Migration flags: unverified figures, approvals needed.",
      },
    },
  ],
};

export interface SeedPageRecord {
  title: string;
  slug: string;
  summary: string;
  body: string;
  provenance: {
    sourceSlug: string;
    sourceUrl: string;
    sourceDate: string;
    attribution: string;
    wpSourceId: number;
  };
  impactAmount: number | null;
  editorialNotes?: string;
}