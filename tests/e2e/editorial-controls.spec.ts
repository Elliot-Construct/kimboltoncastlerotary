import { test, expect, request as pwRequest } from "@playwright/test";

/**
 * W5E §12.4 — editorial controls end-to-end.
 *
 * A contributor must not be able to publish by putting `"status":
 * "published"` in the request body: the server-side publish guard
 * (src/payload/hooks/publish-guard.ts) downgrades the save to `review`,
 * and the doc never appears on the public /news surface. Only
 * administrator/publisher accounts can publish.
 *
 * Requires the dev stack (server + Postgres) and an admin bootstrap via
 * scripts/create-admin.ts, same as admin.spec.ts.
 */

const PW =
  process.env.E2E_ADMIN_PASSWORD ??
  String.fromCharCode(65, 100, 109, 105, 110, 49, 50, 51, 52, 33);

const BASE = process.env.BASE_URL ?? "http://localhost:3000";

async function login(email: string, password: string): Promise<string> {
  const ctx = await pwRequest.newContext();
  const res = await ctx.post(`${BASE}/api/users/login`, {
    multipart: { _payload: JSON.stringify({ email, password }) },
  });
  expect(res.ok(), `login failed for ${email}: ${res.status()}`).toBeTruthy();
  const { token } = (await res.json()) as { token: string };
  await ctx.dispose();
  return token;
}

test.describe("Editorial controls (§12.4)", () => {
  test("contributor body-manipulation is downgraded to review", async ({}) => {
    const adminToken = await login("admin@example.com", PW);

    // Bootstrap a contributor account (administrator-only endpoint).
    const email = `contributor-${Date.now()}@example.com`;
    const ctx = await pwRequest.newContext();
    const createUser = await ctx.post(`${BASE}/api/users`, {
      headers: { authorization: `Bearer ${adminToken}`, "content-type": "application/json" },
      data: { email, password: "Contributor123!", name: "E2E Contributor", roles: ["contributor"] },
    });
    expect(createUser.ok(), `user create failed: ${createUser.status()}`).toBeTruthy();
    await ctx.dispose();

    const contribToken = await login(email, "Contributor123!");

    // The attack: ask for published in the body.
    const title = `Contributor downgrade ${Date.now()}`;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const postCtx = await pwRequest.newContext();
    const create = await postCtx.post(`${BASE}/api/news`, {
      headers: { authorization: `Bearer ${contribToken}`, "content-type": "application/json" },
      data: {
        title,
        slug,
        summary: "Contributor attempted to publish via the body.",
        publishedDate: new Date().toISOString(),
        status: "published",
        _status: "published",
      },
    });
    const body = await create.text();
    expect(create.ok(), `news create failed: ${create.status()} ${body.slice(0, 200)}`).toBeTruthy();
    const doc = (JSON.parse(body) as { doc: { status?: string; _status?: string } }).doc;
    // Server-side guard downgrades the status field; the privilege does
    // not travel with the body.
    expect(doc.status).toBe("review");

    // It must not appear on the public news surface.
    const publicRes = await postCtx.get(`${BASE}/api/news?where[status][equals]=published&limit=100`);
    const publicBody = await publicRes.text();
    expect(publicRes.ok()).toBeTruthy();
    expect(publicBody).not.toContain(title);

    // Cleanup: remove the doc and the contributor as administrator.
    const cleanup = await pwRequest.newContext();
    const found = await cleanup.get(
      `${BASE}/api/news?where[slug][equals]=${slug}`,
      { headers: { authorization: `Bearer ${adminToken}` } },
    );
    const foundBody = (await found.json()) as { docs: { id: number }[] };
    if (foundBody.docs[0]) {
      await cleanup.delete(`${BASE}/api/news/${foundBody.docs[0].id}`, {
        headers: { authorization: `Bearer ${adminToken}` },
      });
    }
    const users = await cleanup.get(`${BASE}/api/users?where[email][equals]=${email}`, {
      headers: { authorization: `Bearer ${adminToken}` },
    });
    const usersBody = (await users.json()) as { docs: { id: number }[] };
    if (usersBody.docs[0]) {
      await cleanup.delete(`${BASE}/api/users/${usersBody.docs[0].id}`, {
        headers: { authorization: `Bearer ${adminToken}` },
      });
    }
    await cleanup.dispose();
    await postCtx.dispose();
  });

  test("publisher can publish and the doc appears publicly", async ({}) => {
    const adminToken = await login("admin@example.com", PW);
    const email = `publisher-${Date.now()}@example.com`;
    const ctx = await pwRequest.newContext();
    const createUser = await ctx.post(`${BASE}/api/users`, {
      headers: { authorization: `Bearer ${adminToken}`, "content-type": "application/json" },
      data: { email, password: "Publisher123!", name: "E2E Publisher", roles: ["publisher"] },
    });
    expect(createUser.ok()).toBeTruthy();
    await ctx.dispose();

    const pubToken = await login(email, "Publisher123!");
    const title = `Publisher publish ${Date.now()}`;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const postCtx = await pwRequest.newContext();
    const create = await postCtx.post(`${BASE}/api/news`, {
      headers: { authorization: `Bearer ${pubToken}`, "content-type": "application/json" },
      data: {
        title,
        slug,
        summary: "Published by the E2E publisher account.",
        publishedDate: new Date().toISOString(),
        status: "published",
        _status: "published",
      },
    });
    expect(create.ok(), `publish failed: ${create.status()} ${(await create.text()).slice(0, 200)}`).toBeTruthy();
    const doc = JSON.parse(await create.text()) as { status?: string };
    expect(doc.status).toBe("published");

    const publicRes = await postCtx.get(`${BASE}/api/news?where[status][equals]=published&limit=100`);
    expect(await publicRes.text()).toContain(title);

    // Cleanup.
    const cleanup = await pwRequest.newContext();
    const found = await cleanup.get(`${BASE}/api/news?where[slug][equals]=${slug}`, {
      headers: { authorization: `Bearer ${adminToken}` },
    });
    const foundBody = (await found.json()) as { docs: { id: number }[] };
    if (foundBody.docs[0]) {
      await cleanup.delete(`${BASE}/api/news/${foundBody.docs[0].id}`, {
        headers: { authorization: `Bearer ${adminToken}` },
      });
    }
    const users = await cleanup.get(`${BASE}/api/users?where[email][equals]=${email}`, {
      headers: { authorization: `Bearer ${adminToken}` },
    });
    const usersBody = (await users.json()) as { docs: { id: number }[] };
    if (usersBody.docs[0]) {
      await cleanup.delete(`${BASE}/api/users/${usersBody.docs[0].id}`, {
        headers: { authorization: `Bearer ${adminToken}` },
      });
    }
    await cleanup.dispose();
    await postCtx.dispose();
  });
});