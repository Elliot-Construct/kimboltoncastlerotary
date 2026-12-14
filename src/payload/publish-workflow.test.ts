import net from "node:net";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Client } from "pg";
import type { Payload } from "payload";

type AppConfig = typeof import("./payload.config").default;

const revalidatePathMock = vi.hoisted(() => vi.fn());
const revalidateTagMock = vi.hoisted(() => vi.fn());
vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
  revalidateTag: revalidateTagMock,
}));

import { revalidateSite, REVALIDATE_PATHS, SITE_CONTENT_TAG } from "./hooks/revalidate";

const DATABASE_URL =
  process.env.DATABASE_URL ?? "postgres://postgres:kcrc_dev_pw@10.250.0.3:5432/kcr_dev";

/** True only when Postgres is reachable AND accepts the credentials. */
async function dbReady(): Promise<boolean> {
  const tcpOk = await new Promise<boolean>((resolve) => {
    const match = /@([^:/?]+):(\d+)/.exec(DATABASE_URL);
    if (!match) return resolve(false);
    const socket = net.connect({ host: match[1], port: Number(match[2]) });
    const done = (ok: boolean) => {
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(2000);
    socket.once("connect", () => done(true));
    socket.once("timeout", () => done(false));
    socket.once("error", () => done(false));
  });
  if (!tcpOk) return false;
  const client = new Client({ connectionString: DATABASE_URL });
  try {
    await client.connect();
    await client.query("select 1");
    return true;
  } catch {
    return false;
  } finally {
    await client.end().catch(() => {});
  }
}

/**
 * W2-cms gate: draft → publish a news doc via the Local API against the
 * throwaway compose Postgres and verify the site-scoped revalidate hook
 * fires on publish. Skipped when no database is reachable or accepts the
 * credentials.
 */
const dbUp = await dbReady();
const suite = dbUp ? describe : describe.skip;

suite("news publish workflow", () => {
  let payload: Payload;

  beforeAll(async () => {
    process.env.PAYLOAD_DB_PUSH = "true";
    const { default: config } = await import("./payload.config");
    payload = await getPayloadSafe(config);
  });

  afterAll(async () => {
    await payload?.db.destroy?.();
  });

  it("creates a draft without revalidating, then publishes and revalidates", async () => {
    revalidatePathMock.mockClear();

    const created = await payload.create({
      collection: "news",
      draft: true,
      data: {
        title: "Workflow test news",
        slug: "workflow-test-news",
        summary: "Temporary doc for the publish workflow test.",
        status: "draft",
        publishedDate: new Date().toISOString(),
      },
    });

    expect(created.status).toBe("draft");
    expect(revalidatePathMock).not.toHaveBeenCalled();

    const published = await payload.update({
      collection: "news",
      id: created.id,
      draft: false,
      data: { status: "published" },
    });

    expect(published.status).toBe("published");
    // W3 blocker 2: publishing must invalidate the public route tree.
    expect(revalidatePathMock).toHaveBeenCalledWith("/", "layout");

    await payload.delete({ collection: "news", id: created.id });
  });

  it("revalidateSite purges every public surface (§12.6)", () => {
    revalidatePathMock.mockClear();
    revalidateTagMock.mockClear();
    revalidateSite();
    // Home + landing tree.
    expect(revalidatePathMock).toHaveBeenCalledWith("/", "layout");
    // Listings, article/detail trees, calendar, sitemap, RSS, ICS.
    for (const path of REVALIDATE_PATHS) {
      expect(revalidatePathMock).toHaveBeenCalledWith(
        path,
        path === "/" ? "layout" : "page",
      );
    }
    expect(revalidateTagMock).toHaveBeenCalledWith(SITE_CONTENT_TAG, { expire: 0 });
  });

  it("unpublishing purges too, so content disappears from all surfaces", async () => {
    revalidatePathMock.mockClear();
    const created = await payload.create({
      collection: "news",
      draft: true,
      data: {
        title: "Unpublish test news",
        slug: "unpublish-test-news",
        summary: "Temporary doc for the unpublish test.",
        status: "draft",
        publishedDate: new Date().toISOString(),
      },
    });
    await payload.update({
      collection: "news",
      id: created.id,
      draft: false,
      data: { status: "published" },
    });
    revalidatePathMock.mockClear();
    const unpublished = await payload.update({
      collection: "news",
      id: created.id,
      draft: false,
      data: { status: "draft" },
    });
    expect(unpublished.status).toBe("draft");
    // published → draft must purge the whole tree, not just the home page.
    expect(revalidatePathMock).toHaveBeenCalledWith("/", "layout");
    expect(revalidatePathMock).toHaveBeenCalledWith("/news", "page");
    await payload.delete({ collection: "news", id: created.id });
  });
});

async function getPayloadSafe(config: AppConfig): Promise<Payload> {
  const { getPayload } = await import("payload");
  return getPayload({ config });
}