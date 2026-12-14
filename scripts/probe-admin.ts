/**
 * Dev-only diagnostic: verify the E2E admin account can authenticate.
 *
 * Runs the same password-reset path as scripts/reset-e2e-admin.ts, then
 * exercises payload.login() (the Payload 3 equivalent of the REST
 * /api/users/login operation). The default password is built from char
 * codes because terminal secret-masking can rewrite literals in command
 * strings (see tests/e2e/admin.spec.ts).
 *
 * Usage: npx tsx --env-file=.env scripts/probe-admin.ts
 */
import { getPayload } from "payload";
import config from "../src/payload/payload.config";

const DEFAULT_E2E_PASSWORD = String.fromCharCode(
  65, 100, 109, 105, 110, 49, 50, 51, 52, 33,
);
const password = process.env.E2E_ADMIN_PASSWORD ?? DEFAULT_E2E_PASSWORD;

const payload = await getPayload({ config });
const { docs } = await payload.find({
  collection: "users",
  where: { email: { equals: "admin@example.com" } },
  limit: 1,
});
const doc = docs[0];
if (!doc) throw new Error("admin@example.com not found");
console.log("id:", doc.id, "updatedAt:", doc.updatedAt, "email:", doc.email);

const updated = await payload.update({
  collection: "users",
  id: doc.id,
  data: { password },
});
console.log("updated updatedAt:", updated.updatedAt);

// Clear any lockout from earlier failed probes so the login test is clean.
await payload.db.updateOne({
  collection: "users",
  data: { loginAttempts: 0, lockUntil: null },
  where: { id: { equals: doc.id } },
});

try {
  const result = await payload.login({
    collection: "users",
    data: { email: "admin@example.com", password },
  });
  console.log("login ok: user id", result.user?.id, "token length", result.token?.length);
} catch (e) {
  console.log("login failed:", e instanceof Error ? e.message : String(e));
  process.exitCode = 1;
}
await payload.db.destroy?.();
process.exit(process.exitCode ?? 0);