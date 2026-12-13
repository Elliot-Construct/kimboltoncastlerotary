"use server";

import { headers } from "next/headers";
import {
  FORM_SCHEMAS,
  FORM_TITLES,
  fieldErrors,
  type FormKey,
} from "@/lib/forms/schemas";
import { checkRateLimit } from "@/lib/forms/rate-limit";
import { isSameOrigin } from "@/lib/forms/origin";
import { sendEnquiryMail } from "@/lib/forms/mail";

/**
 * Server actions for the public enquiry forms. Each action:
 * 1. checks Origin/Referer against Host (CSRF guard, POST-only actions),
 * 2. rate-limits by client IP + form key,
 * 3. validates with zod,
 * 4. delivers via SMTP (Mailpit in dev),
 * 5. returns an accessible state object for useActionState.
 *
 * The action never throws: any delivery failure becomes a FormState error
 * so the form always renders an outcome (W3 silent-failure #3/#24).
 */

export interface FormState {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
}

const RECIPIENT =
  process.env.FORM_RECIPIENT_EMAIL ?? "enquiries@kimboltoncastlerotaryclub.org";
const SENDER = "website@kimboltoncastlerotaryclub.org";

/**
 * Client IP for rate limiting: trust the LAST X-Forwarded-For entry — the
 * hop appended by our proxy — not the first, which any client can spoof
 * (W3 security #6 / code-review M15).
 */
function clientIp(h: Headers): string {
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded.split(",");
    const last = hops[hops.length - 1];
    if (last && last.trim()) return last.trim();
  }
  return h.get("x-real-ip") ?? "unknown";
}

async function handleSubmit(
  formKey: FormKey,
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const h = await headers();

  if (!isSameOrigin(h.get("origin") ?? h.get("referer"), h.get("host"))) {
    return {
      status: "error",
      message: "Your browser session was not recognised. Please try again.",
    };
  }

  const limit = checkRateLimit(`${formKey}:${clientIp(h)}`);
  if (!limit.ok) {
    return {
      status: "error",
      message: `Too many submissions. Please try again in about ${Math.ceil(
        limit.retryAfterSec / 60,
      )} minute(s).`,
    };
  }

  const raw = Object.fromEntries(formData.entries());
  const parsed = FORM_SCHEMAS[formKey].safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      errors: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const lines = Object.entries(data)
    .filter(([key, value]) => key !== "website" && value)
    .map(([key, value]) => `${key}: ${String(value)}`);
  const text = [
    `${FORM_TITLES[formKey]} — Kimbolton Castle Rotary Club website`,
    "",
    ...lines,
    "",
    `Submitted: ${new Date().toISOString()}`,
  ].join("\n");

  let result;
  try {
    result = await sendEnquiryMail({
      to: RECIPIENT,
      from: SENDER,
      subject: `[${FORM_TITLES[formKey]}] ${data.name}`,
      text,
    });
  } catch (error) {
    // Defence in depth: sendEnquiryMail returns MailResult, but a throw
    // must still surface as a form error, never an unhandled action
    // rejection (W3 silent-failure #24).
    console.error("[forms] delivery threw:", error);
    result = { ok: false, error: "delivery failed" };
  }

  if (!result.ok) {
    console.error("[forms] delivery failed:", result.error);
    return {
      status: "error",
      message:
        "We couldn't send your message just now. Please try again, or contact us directly.",
    };
  }

  return {
    status: "success",
    message: "Thank you — your message has been sent. We'll be in touch soon.",
  };
}

export async function submitJoin(prev: FormState, formData: FormData) {
  return handleSubmit("join", prev, formData);
}

export async function submitVolunteer(prev: FormState, formData: FormData) {
  return handleSubmit("volunteer", prev, formData);
}

export async function submitContact(prev: FormState, formData: FormData) {
  return handleSubmit("contact", prev, formData);
}

export async function submitSupport(prev: FormState, formData: FormData) {
  return handleSubmit("support", prev, formData);
}

export async function submitRequestSupport(prev: FormState, formData: FormData) {
  return handleSubmit("request-support", prev, formData);
}