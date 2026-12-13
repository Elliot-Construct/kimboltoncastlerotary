import { z } from "zod";

/**
 * Zod schemas for the public enquiry forms (join, volunteer, contact,
 * support, request-support). Every field is bounded; every message is
 * user-facing prose (no internals leak to the client).
 */

const name = z
  .string()
  .trim()
  .min(2, "Please enter your name (at least 2 characters).")
  .max(120, "Please keep your name under 120 characters.");

const email = z
  .string()
  .trim()
  .min(3, "Please enter an email address.")
  .max(254, "That email address is too long.")
  .email("Please enter a valid email address.");

const message = z
  .string()
  .trim()
  .min(10, "Please tell us a little more (at least 10 characters).")
  .max(4000, "Please keep your message under 4000 characters.");

const honeypot = z.string().max(0, "Submission rejected.").optional();

export const joinSchema = z.object({
  name,
  email,
  phone: z.string().trim().max(40, "Please keep your phone number short.").optional(),
  interest: z
    .enum(["visit", "join", "more-info"], {
      error: "Please choose what you would like to do.",
    })
    .default("visit"),
  message: message.optional(),
  website: honeypot,
});

export const volunteerSchema = z.object({
  name,
  email,
  phone: z.string().trim().max(40, "Please keep your phone number short.").optional(),
  interests: z
    .string()
    .trim()
    .max(200, "Please keep your interests under 200 characters.")
    .optional(),
  message,
  website: honeypot,
});

export const contactSchema = z.object({
  name,
  email,
  subject: z
    .string()
    .trim()
    .max(160, "Please keep the subject under 160 characters.")
    .optional(),
  message,
  website: honeypot,
});

export const supportSchema = z.object({
  name,
  email,
  organisation: z
    .string()
    .trim()
    .max(160, "Please keep the organisation name under 160 characters.")
    .optional(),
  message,
  website: honeypot,
});

export type JoinInput = z.input<typeof joinSchema>;
export type VolunteerInput = z.input<typeof volunteerSchema>;
export type ContactInput = z.input<typeof contactSchema>;
export type SupportInput = z.input<typeof supportSchema>;

export type FormKey = "join" | "volunteer" | "contact" | "support" | "request-support";

export const FORM_SCHEMAS: Record<FormKey, z.ZodType> = {
  join: joinSchema,
  volunteer: volunteerSchema,
  contact: contactSchema,
  support: supportSchema,
  "request-support": supportSchema,
};

export const FORM_TITLES: Record<FormKey, string> = {
  join: "Join or visit",
  volunteer: "Volunteer enquiry",
  contact: "Contact the club",
  support: "Support enquiry",
  "request-support": "Request support",
};

/** Flatten zod issues into { fieldName: firstMessage } for the error summary. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !(field in out)) {
      out[field] = issue.message;
    }
  }
  return out;
}