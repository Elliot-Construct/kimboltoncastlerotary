import type { CollectionBeforeValidateHook } from "payload";
import { asRoleCarrier, canPublish } from "../access";

/**
 * Server-side publication enforcement (W5G §14.2).
 *
 * `status` is a normal editable field, so a contributor or reviewer could
 * otherwise publish by putting `"status": "published"` in the request body.
 * This hook runs on every create/update: when the incoming payload asks for
 * published but the user lacks the publish privilege, the status is
 * downgraded to `review` (the draft save still succeeds — the privilege
 * simply does not travel with the body). When the user may publish,
 * `publishedAt` is stamped server-side so the audit trail cannot be forged
 * or left empty.
 *
 * Collections with a `status` field wire this into `hooks.beforeValidate`.
 */
export const enforcePublishRole: CollectionBeforeValidateHook = ({ req, data }) => {
  if (!data || typeof data !== "object") return data;
  const requested = (data as { status?: unknown }).status;
  if (requested !== "published") return data;

  const user = asRoleCarrier(req.user);
  // Anonymous Local API writes (feed jobs, scripts, tests) are the trusted
  // server context — collection access control already gates REST writes,
  // so only a present user lacking the privilege is downgraded.
  if (!user || canPublish(user)) {
    // Stamp the publish time server-side; a body-supplied value is ignored.
    (data as { publishedAt?: unknown }).publishedAt = new Date().toISOString();
    return data;
  }

  (data as { status?: unknown }).status = "review";
  return data;
};

/**
 * Restricted-media guard (W5G §14.3): content may not be published while
 * referencing media whose rights/consent status is `restricted`. Runs in
 * the same beforeValidate pass as enforcePublishRole; only fires when the
 * doc is (or is becoming) published and carries an upload relation.
 */
export const enforceMediaRights: CollectionBeforeValidateHook = async ({
  req,
  data,
}) => {
  if (!data || typeof data !== "object") return data;
  const doc = data as Record<string, unknown>;
  if (doc.status !== "published") return data;

  const relationFields = ["image", "photo", "document", "media"] as const;
  for (const field of relationFields) {
    const value = doc[field];
    if (value === undefined || value === null) continue;
    const ids = Array.isArray(value) ? value : [value];
    for (const entry of ids) {
      const id =
        typeof entry === "object" && entry !== null && "id" in entry
          ? (entry as { id: unknown }).id
          : entry;
      if (typeof id !== "number" && typeof id !== "string") continue;
      let media: { rightsStatus?: unknown } | null = null;
      try {
        media = (await req.payload.findByID({
          collection: "media",
          id,
          depth: 0,
          overrideAccess: true,
        })) as { rightsStatus?: unknown } | null;
      } catch {
        // Missing media is a validation concern, not a rights one.
        continue;
      }
      if (media?.rightsStatus === "restricted") {
        throw new Error(
          `Cannot publish: ${field} references restricted media (id ${String(id)}).`,
        );
      }
    }
  }
  return data;
};