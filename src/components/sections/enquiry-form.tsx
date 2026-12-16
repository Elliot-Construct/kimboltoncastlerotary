"use client";

import * as React from "react";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { FormState } from "@/lib/forms/actions";

/**
 * Accessible enquiry form wired to a server action via useActionState.
 * Renders an error summary (role=alert) linking to each invalid field,
 * a live success region (role=status), and a hidden honeypot field.
 */

export interface FieldDef {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "textarea" | "select";
  required?: boolean;
  options?: { value: string; label: string }[];
  hint?: string;
}

interface EnquiryFormProps {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  fields: FieldDef[];
  submitLabel?: string;
  notice?: string;
}

const initialState: FormState = { status: "idle" };

export function EnquiryForm({
  action,
  fields,
  submitLabel = "Send",
  notice,
}: EnquiryFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const fieldId = (name: string) => `field-${name}`;

  const errorEntries = Object.entries(state.errors ?? {});

  return (
    <form action={formAction} className="kcrc-enquiry-form space-y-5 rounded-2xl border border-border/70 bg-card p-5 sm:p-7" noValidate>
      {state.status === "error" && (errorEntries.length > 0 || state.message) ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm"
        >
          <p className="font-semibold text-destructive">
            {state.message ?? "Please fix the following:"}
          </p>
          {errorEntries.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {errorEntries.map(([field, msg]) => (
                <li key={field}>
                  <a
                    href={`#${fieldId(field)}`}
                    className="text-destructive underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destructive"
                  >
                    {msg}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {state.status === "success" ? (
        <div
          role="status"
          className="rounded-lg border border-brand-blue/40 bg-secondary p-4 text-sm text-secondary-foreground"
        >
          {state.message}
        </div>
      ) : null}

      {fields.map((field) => (
        <div key={field.name} className="space-y-1">
          <Label htmlFor={fieldId(field.name)}>
            {field.label}
            {field.required ? (
              <span aria-hidden="true" className="text-destructive">
                {" "}
                *
              </span>
            ) : null}
          </Label>
          {field.hint ? (
            <p id={`${fieldId(field.name)}-hint`} className="text-xs text-muted-foreground">
              {field.hint}
            </p>
          ) : null}
          {field.type === "textarea" ? (
            <textarea
              id={fieldId(field.name)}
              name={field.name}
              required={field.required}
              rows={5}
              aria-describedby={field.hint ? `${fieldId(field.name)}-hint` : undefined}
              aria-invalid={state.errors?.[field.name] ? true : undefined}
              className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
            />
          ) : field.type === "select" ? (
            <select
              id={fieldId(field.name)}
              name={field.name}
              required={field.required}
              aria-invalid={state.errors?.[field.name] ? true : undefined}
              className="h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
            >
              {field.options?.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : (
            <Input
              id={fieldId(field.name)}
              name={field.name}
              type={field.type ?? "text"}
              autoComplete={field.name === "name" ? "name" : field.type === "email" ? "email" : field.type === "tel" ? "tel" : undefined}
              required={field.required}
              aria-describedby={field.hint ? `${fieldId(field.name)}-hint` : undefined}
              aria-invalid={state.errors?.[field.name] ? true : undefined}
            />
          )}
        </div>
      ))}

      {/* Honeypot: hidden from people, visible to bots. */}
      <div className="absolute -left-[9999px] size-px overflow-hidden" aria-hidden="true">
        <label htmlFor="field-website">Website</label>
        <input id="field-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {notice ? <p className="text-xs text-muted-foreground">{notice}</p> : null}

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Sending…" : submitLabel}
      </Button>
    </form>
  );
}