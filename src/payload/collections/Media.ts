import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";

/**
 * Media library (PLAN §5): private asset/provenance register — alt text,
 * caption, credit, rights/consent status, focal point and usage
 * constraints. Upload constraints enforced server-side.
 */
export const Media: CollectionConfig = {
  slug: "media",
  upload: {
    staticDir: "media",
    mimeTypes: ["image/*", "application/pdf"],
  },
  admin: {
    group: "Content",
    description: "Approved club media with rights and provenance.",
  },
  access: {
    ...contentAccess({
      createRoles: ["administrator", "publisher", "contributor"],
      updateRoles: ["administrator", "publisher", "contributor"],
      deleteRoles: ["administrator", "publisher"],
    }),
    // Static file URLs remain public; the collection itself is editor-only.
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: "alt",
      type: "text",
      required: true,
      admin: { description: "Accessible alt text describing the image." },
    },
    { name: "caption", type: "textarea" },
    {
      name: "credit",
      type: "text",
      admin: { description: "Photographer or owner credit." },
    },
    {
      name: "rightsStatus",
      type: "select",
      required: true,
      defaultValue: "pending",
      options: ["approved", "pending", "restricted"],
      admin: { description: "Rights/consent status; only approved media may be published." },
    },
    {
      name: "focalPoint",
      type: "text",
      admin: { description: "Image focal point as x,y percentages, e.g. 50,40." },
    },
    {
      name: "usageConstraints",
      type: "textarea",
      admin: { description: "Where and how this asset may be used." },
    },
  ],
};