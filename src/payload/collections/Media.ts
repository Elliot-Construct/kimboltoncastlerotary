import type { CollectionBeforeValidateHook, CollectionConfig } from "payload";
import { contentAccess } from "../access";

/**
 * Media library (PLAN §5): private asset/provenance register — alt text,
 * caption, credit, rights/consent status, focal point and usage
 * constraints. Upload constraints enforced server-side.
 *
 * W5G §14.3:
 * - explicit mime allowlist (no `image/*` wildcard): SVG is excluded —
 *   it is the one image type that can carry script, and the club has no
 *   workflow that needs vector uploads.
 * - 10 MiB size cap enforced in beforeValidate (req.file.size).
 * - restricted vs public separation: only editors can read the collection
 *   and published content may not reference `restricted` media
 *   (enforceMediaRights in hooks/publish-guard.ts). Static URLs under
 *   /media remain public by design; rights are enforced at reference
 *   time, documented in docs/review/W5-REMEDIATION.md.
 */
export const MEDIA_MAX_BYTES = 10 * 1024 * 1024; // 10 MiB

export const MEDIA_MIME_TYPES: readonly string[] = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/avif",
  "application/pdf",
];

export const validateMediaUpload: CollectionBeforeValidateHook = ({ req }) => {
  const file = req.file;
  if (!file) return;
  // Payload's request File carries `size` (bytes) and `mimetype`.
  if (typeof file.size === "number" && file.size > MEDIA_MAX_BYTES) {
    throw new Error(
      `File too large: ${file.size} bytes exceeds the ${MEDIA_MAX_BYTES} byte upload cap.`,
    );
  }
  if (typeof file.mimetype === "string" && !MEDIA_MIME_TYPES.includes(file.mimetype)) {
    throw new Error(`File type ${file.mimetype} is not an allowed media type.`);
  }
};

export const Media: CollectionConfig = {
  slug: "media",
  upload: {
    staticDir: "media",
    mimeTypes: [...MEDIA_MIME_TYPES],
  },
  admin: {
    group: "Content",
    description: "Approved club media with rights and provenance.",
  },
  hooks: {
    beforeValidate: [validateMediaUpload],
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