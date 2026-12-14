import type { Access, CollectionConfig, Where } from "payload";

/**
 * Editorial roles per PLAN §5 (least privilege):
 * administrator — full control incl. users and media rights.
 * publisher — communications lead: publishes club content.
 * contributor — drafts content, cannot publish or delete.
 * events — events coordinator: manages Events only.
 * trustee — trustees: approves impact/financial publishing.
 * reviewer — reads everything, moves items through review.
 */
export const ROLES = [
  "administrator",
  "publisher",
  "contributor",
  "events",
  "trustee",
  "reviewer",
] as const;

export type Role = (typeof ROLES)[number];

type RoleCarrier = { roles?: Role[] } | null | undefined;

/**
 * Roles allowed to flip a document to `status: "published"` (W5G §14.2).
 * Publication is a server-side privilege, not a body field: a contributor
 * or reviewer sending `status: "published"` in a create/update payload is
 * downgraded, never trusted (see enforcePublishRole).
 */
export const PUBLISH_ROLES: readonly Role[] = ["administrator", "publisher"];

/**
 * Runtime guard for req.user (W3 TS review H3): every access control in
 * the app trusts this, so a non-object or malformed roles array must not
 * pass through as a RoleCarrier unchecked.
 */
export function asRoleCarrier(user: unknown): RoleCarrier {
  if (typeof user !== "object" || user === null) return null;
  const candidate = user as { roles?: unknown };
  if (!("roles" in candidate)) return null;
  if (!Array.isArray(candidate.roles)) return null;
  const roles = candidate.roles.filter(
    (role): role is Role => typeof role === "string" && (ROLES as readonly string[]).includes(role),
  );
  return { roles };
}

export function hasRole(user: RoleCarrier, ...roles: Role[]): boolean {
  if (!user?.roles) return false;
  return roles.some((role) => user.roles?.includes(role));
}

function isAdministrator(user: RoleCarrier): boolean {
  return hasRole(user, "administrator");
}

/** True when the user may publish (W5G §14.2). */
export function canPublish(user: RoleCarrier): boolean {
  return hasRole(user, ...PUBLISH_ROLES);
}

/**
 * Server-side publication check (W5G §14.2): if the incoming payload asks
 * for `status: "published"` but the user cannot publish, return the
 * downgraded status. Returns undefined when no change is needed.
 *
 * Downgrade (not throw) so a contributor's draft save still succeeds —
 * the privilege simply does not travel with the body.
 */
export function publishStatusGuard(
  user: RoleCarrier,
  requestedStatus: unknown,
): "draft" | "review" | undefined {
  if (requestedStatus !== "published") return undefined;
  if (canPublish(user)) return undefined;
  return "review";
}

/**
 * Server-side access control shared by content collections.
 * - read: authenticated editors see everything; anonymous visitors only
 *   published records (public endpoints expose published records only).
 * - create/update: restricted to the roles allowed for that collection.
 * - delete: administrator/publisher only unless overridden.
 */
export function contentAccess(options: {
  createRoles: Role[];
  updateRoles: Role[];
  deleteRoles?: Role[];
}): NonNullable<CollectionConfig["access"]> {
  const { createRoles, updateRoles, deleteRoles = ["administrator", "publisher"] } = options;

  const read: Access = ({ req }) => {
    if (req.user) return true;
    const publishedOnly: Where = { status: { equals: "published" } };
    return publishedOnly;
  };

  const create: Access = ({ req }) => hasRole(asRoleCarrier(req.user), ...createRoles);

  const update: Access = ({ req }) => {
    const user = asRoleCarrier(req.user);
    if (isAdministrator(user)) return true;
    return hasRole(user, ...updateRoles);
  };

  const remove: Access = ({ req }) => hasRole(asRoleCarrier(req.user), ...deleteRoles);

  return { create, read, update, delete: remove };
}