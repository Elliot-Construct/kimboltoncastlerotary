import { z } from "zod";

/**
 * Zod schemas for the public enquiry forms (join, volunteer, contact,
 * support, request-support). Every field is bounded; every message is
 * user-facing prose (no internals leak to the client).
 *
 * Header-boundary fields (name, email, subject, organisation, interests,
 * phone) reject control characters so a submission can never inject SMTP
 * headers (W3 security #3); mail.ts strips CR/LF again at write time as
 * defence in depth. `message` keeps newlines — it is body text, not a
 * header.
 */

const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

const CONTROL_CHAR_MESSAGE = "Please remove special control characters and try again.";

/** Trim + reject control characters, for fields that reach mail headers. */
function headerSafeText(max: number, maxMessage: string) {
  return z
    .string()
    .trim()
    .max(max, maxMessage)
    .refine((value) => !CONTROL_CHARS.test(value), CONTROL_CHAR_MESSAGE);
}

const name = z
  .string()
  .trim()
  .min(2, "Please enter your name (at least 2 characters).")
  .max(120, "Please keep your name under 120 characters.")
  .refine((value) => !CONTROL_CHARS.test(value), CONTROL_CHAR_MESSAGE);

const email = z
  .string()
  .trim()
  .min(3, "Please enter an email address.")
  .max(254, "That email address is too long.")
  .email("Please enter a valid email address.")
  .refine((value) => !CONTROL_CHARS.test(value), CONTROL_CHAR_MESSAGE);

const message = z
  .string()
  .trim()
  .min(10, "Please tell us a little more (at least 10 characters).")
  .max(4000, "Please keep your message under 4000 characters.");

const honeypot = z.string().max(0, "Submission rejected.").optional();

export const joinSchema = z.object({
  name,
  email,
  phone: headerSafeText(40, "Please keep your phone number short.").optional(),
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
  phone: headerSafeText(40, "Please keep your phone number short.").optional(),
  interests: headerSafeText(200, "Please keep your interests under 200 characters.").optional(),
  message,
  website: honeypot,
});

export const contactSchema = z.object({
  name,
  email,
  subject: headerSafeText(160, "Please keep the subject under 160 characters.").optional(),
  message,
  website: honeypot,
});

export const supportSchema = z.object({
  name,
  email,
  organisation: headerSafeText(160, "Please keep the organisation name under 160 characters.").optional(),
  message,
  website: honeypot,
});

export type JoinInput = z.input<typeof joinSchema>;
export type VolunteerInput = z.input<typeof volunteerSchema>;
export type ContactInput = z.input<typeof contactSchema>;
export type SupportInput = z.input<typeof supportSchema>;

export type FormKey = "join" | "volunteer" | "contact" | "support" | "request-support";

/**
 * Concrete schema types, not bare z.ZodType (W3 TS review H2): the parsed
 * data keeps name/email at the call site instead of collapsing to unknown,
 * while remaining open for the per-form optional fields.
 */
type FormOutput = { name: string; email: string } & Record<string, unknown>;

export const FORM_SCHEMAS: Record<FormKey, z.ZodType<FormOutput, unknown>> = {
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