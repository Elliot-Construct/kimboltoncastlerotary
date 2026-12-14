import type { GlobalConfig } from "payload";
import { contentAccess } from "../access";

/**
 * Site settings global (W5E, brief §12.6/§6): editor-configurable site
 * identity and featured-content selection consumed by
 * `getSiteSettings()` in src/lib/content/access.ts. Read is public; writes
 * are administrator/publisher only.
 */
export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  admin: { group: "Content" },
  access: {
    read: () => true,
    ...contentAccess({
      createRoles: ["administrator", "publisher"],
      updateRoles: ["administrator", "publisher"],
    }),
  },
  fields: [
    { name: "siteName", type: "text" },
    { name: "tagline", type: "text" },
    { name: "contactEmail", type: "text" },
    { name: "address", type: "textarea" },
    {
      name: "socialLinks",
      type: "array",
      fields: [
        { name: "label", type: "text", required: true },
        { name: "url", type: "text", required: true },
      ],
    },
    {
      name: "featuredProjectSlugs",
      type: "text",
      hasMany: true,
      admin: { description: "Slugs of projects featured on the homepage." },
    },
    {
      name: "featuredNewsSlugs",
      type: "text",
      hasMany: true,
      admin: { description: "Slugs of news items featured on the homepage." },
    },
    {
      name: "featuredEventSlugs",
      type: "text",
      hasMany: true,
      admin: { description: "Slugs of events featured on the homepage." },
    },
  ],
};