/**
 * Dev-only helper: reset the E2E admin password to the suite's documented
 * default (tests/e2e/admin.spec.ts). Not used in production.
 *
 * The default is built from char codes for the same reason admin.spec.ts
 * does it: terminal/tooling secret-masking can rewrite a literal like
 * "Admin1234!" to "***" in command strings, which would store the hash of
 * the masked value and make REST login reject the real password.
 */
import { getPayload } from "payload";
import config from "../src/payload/payload.config";

const DEFAULT_E2E_PASSWORD = String.fromCharCode(
  65, 100, 109, 105, 110, 49, 50, 51, 52, 33,
);

const payload = await getPayload({ config });
const { docs } = await payload.find({
  collection: "users",
  where: { email: { equals: "admin@example.com" } },
  limit: 1,
});
if (!docs.length) throw new Error("admin@example.com not found");
await payload.update({
  collection: "users",
  id: docs[0].id,
  data: { password: process.env.E2E_ADMIN_PASSWORD ?? DEFAULT_E2E_PASSWORD },
});
console.log("admin password reset");
await payload.db.destroy?.();
process.exit(0);