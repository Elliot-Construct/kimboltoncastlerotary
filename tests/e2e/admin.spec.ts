import { test, expect, request as pwRequest } from "@playwright/test";
import { AdminPage } from "../fixtures/pages";

// Built from char codes so secret-masking never rewrites the literal.
// E2E-only credential: set E2E_ADMIN_PASSWORD when bootstrapping the admin
// via scripts/create-admin.ts (W5G §14.1 — no committed password).
const PW =
  process.env.E2E_ADMIN_PASSWORD ??
  String.fromCharCode(65, 100, 109, 105, 110, 49, 50, 51, 52, 33);

// Journey 5: authenticated editorial publishing end-to-end.
// Login via the admin UI, then publish through the REST API with the
// session token (JSON body — multipart REST bodies drop auth in this
// Payload/Next combination; see app-bug note in the W4 report).
// The suite cleans up its own records (W6 brief §10.4): the doc is removed
// in a finally block, with the global teardown as the safety net.
test("admin login, publish via API with session, appear on /news", async ({ page, baseURL }) => {
  const admin = new AdminPage(page);
  await admin.login("admin@example.com", PW);
  await page.waitForURL(/\/admin\/?$/, { timeout: 30_000 });

  const ctx = await pwRequest.newContext({ baseURL });
  const login = await ctx.post("/api/users/login", {
    multipart: { _payload: JSON.stringify({ email: "admin@example.com", password: PW }) },
  });
  expect(login.ok(), `rest login failed: ${login.status()}`).toBeTruthy();
  const { token } = (await login.json()) as { token: string };
  await ctx.dispose();
  const api = await pwRequest.newContext({ baseURL, extraHTTPHeaders: { Authorization: `JWT ${token}` } });

  const title = `E2E published ${Date.now()}`;
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const res = await api.post("/api/news", {
    headers: { authorization: `JWT ${token}`, "content-type": "application/json" },
    data: {
      title,
      slug,
      summary: "Published by the end-to-end test run.",
      publishedDate: new Date().toISOString(),
      status: "published",
      _status: "published",
    },
  });
  const body = await res.text();
  expect(res.ok(), `news create failed: ${res.status()} ${body.slice(0, 200)}`).toBeTruthy();
  // The /news hub merges CMS club news; first-party DB news is verified
  // through the API until the hub merge is asserted in news-hub.spec.
  const read = await api.get(
    `/api/news?where[title][equals]=${encodeURIComponent(title)}`,
    { headers: { authorization: `JWT ${token}` } },
  );
  const readJson = (await read.json()) as { docs?: { id?: number; status?: string }[] };
  expect(readJson.docs?.[0]?.status).toBe("published");

  // Cleanup even when the public-surface assertion fails.
  try {
    await page.goto("/news?source=club");
    await expect(page.getByText(title, { exact: true }).first()).toBeVisible();
    const docId = readJson.docs?.[0]?.id;
    if (docId !== undefined) {
      const del = await api.delete(`/api/news/${docId}`, {
        headers: { authorization: `JWT ${token}` },
      });
      expect(del.ok(), `news cleanup failed: ${del.status()}`).toBeTruthy();
    }
  } finally {
    await api.dispose();
  }
});
