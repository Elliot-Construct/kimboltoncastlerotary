import type { CollectionBeforeValidateHook, CollectionConfig } from "payload";
import { contentAccess } from "../access";
import {
  categoriesField,
  publishedAtField,
  seoField,
  slugField,
  statusField,
  summaryField,
} from "../fields";
import { deleteRevalidate, publishRevalidate } from "../hooks/revalidate";
import { enforceMediaRights, enforcePublishRole } from "../hooks/publish-guard";

/**
 * Events (PLAN §5): public/private calendar with IANA time zone, venue,
 * accessibility, cancellation status, organiser and booking URL.
 */
const validateTimezone: CollectionBeforeValidateHook = ({ data }) => {
  const timezone = data?.timezone;
  if (typeof timezone !== "string" || timezone.trim().length === 0) return;
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone: timezone });
  } catch {
    throw new Error(`Invalid IANA time zone: ${timezone}`);
  }
};

export const Events: CollectionConfig = {
  slug: "events",
  admin: { useAsTitle: "title", group: "Content" },
  versions: { drafts: true },
  access: contentAccess({
    createRoles: ["administrator", "publisher", "events"],
    updateRoles: ["administrator", "publisher", "events", "reviewer"],
  }),
  hooks: {
    beforeValidate: [validateTimezone, enforcePublishRole, enforceMediaRights],
    afterChange: [publishRevalidate],
    afterDelete: [deleteRevalidate],
  },
  fields: [
    slugField,
    { name: "title", type: "text", required: true },
    summaryField,
    {
      name: "startDate",
      type: "date",
      required: true,
      admin: { date: { pickerAppearance: "dayAndTime" } },
    },
    {
      name: "endDate",
      type: "date",
      required: true,
      admin: { date: { pickerAppearance: "dayAndTime" } },
    },
    {
      name: "timezone",
      type: "text",
      required: true,
      defaultValue: "Europe/London",
      admin: { description: "IANA time zone, e.g. Europe/London." },
    },
    { name: "venue", type: "text" },
    {
      name: "visibility",
      type: "select",
      required: true,
      defaultValue: "public",
      options: ["public", "private"],
      admin: { position: "sidebar" },
    },
    categoriesField,
    { name: "accessibility", type: "textarea" },
    {
      name: "cancelled",
      type: "checkbox",
      defaultValue: false,
      admin: { position: "sidebar" },
    },
    {
      name: "cancellationNote",
      type: "textarea",
      admin: { condition: () => true },
    },
    { name: "organiser", type: "text" },
    {
      name: "bookingUrl",
      type: "text",
      admin: { description: "External registration/booking link, if any." },
    },
    // Ingestion metadata (W3 blocker 3: durable feed store). Imported
    // district events upsert by feedSource+externalId.
    {
      name: "feedSource",
      type: "text",
      admin: { description: "Feed source id for imported events; empty for club-authored." },
    },
    { name: "externalId", type: "text", admin: { description: "Stable id from the source." } },
    { name: "allDay", type: "checkbox", defaultValue: false },
    { name: "contentHash", type: "text", admin: { readOnly: true } },
    { name: "revision", type: "number", defaultValue: 0, admin: { readOnly: true } },
    { name: "firstSeenAt", type: "date", admin: { readOnly: true } },
    { name: "lastSeenAt", type: "date", admin: { readOnly: true } },
    statusField,
    publishedAtField,
    seoField,
  ],
};