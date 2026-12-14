import { describe, expect, it } from "vitest";
import { asRoleCarrier, canPublish, publishStatusGuard } from "./access";
import { enforceMediaRights, enforcePublishRole } from "./hooks/publish-guard";

function reqWith(roles: string[] | undefined) {
  return {
    user: roles === undefined ? undefined : { roles },
    payload: {
      findByID: async ({ id }: { collection: string; id: unknown; depth?: number; overrideAccess?: boolean }) => {
        if (id === "restricted-1") return { rightsStatus: "restricted" };
        if (id === "approved-1") return { rightsStatus: "approved" };
        return null;
      },
    },
  };
}

describe("canPublish / publishStatusGuard (§14.2)", () => {
  it("administrator and publisher may publish", () => {
    expect(canPublish(asRoleCarrier({ roles: ["administrator"] }))).toBe(true);
    expect(canPublish(asRoleCarrier({ roles: ["publisher"] }))).toBe(true);
  });

  it("contributor, reviewer, events, trustee and anonymous may not", () => {
    for (const roles of [["contributor"], ["reviewer"], ["events"], ["trustee"], []]) {
      expect(canPublish(asRoleCarrier({ roles })), JSON.stringify(roles)).toBe(false);
    }
    expect(canPublish(asRoleCarrier(undefined))).toBe(false);
    expect(canPublish(null)).toBe(false);
  });

  it("downgrades a published request from a non-publishing user to review", () => {
    expect(publishStatusGuard(asRoleCarrier({ roles: ["contributor"] }), "published")).toBe("review");
    expect(publishStatusGuard(asRoleCarrier({ roles: ["reviewer"] }), "published")).toBe("review");
    expect(publishStatusGuard(asRoleCarrier(undefined), "published")).toBe("review");
  });

  it("leaves publish requests from publishers untouched and other statuses alone", () => {
    expect(publishStatusGuard(asRoleCarrier({ roles: ["publisher"] }), "published")).toBeUndefined();
    expect(publishStatusGuard(asRoleCarrier({ roles: ["contributor"] }), "draft")).toBeUndefined();
    expect(publishStatusGuard(asRoleCarrier({ roles: ["contributor"] }), "review")).toBeUndefined();
  });
});

describe("enforcePublishRole hook (§14.2)", () => {
  it("downgrades status in the body for a contributor", async () => {
    const data: Record<string, unknown> = { title: "t", status: "published" };
    const out = (await enforcePublishRole({
      req: reqWith(["contributor"]) as never,
      data,
      operation: "create",
      collection: {} as never,
      context: {} as never,
    })) as Record<string, unknown>;
    expect(out.status).toBe("review");
    expect(out.publishedAt).toBeUndefined();
  });

  it("stamps publishedAt server-side for a publisher and ignores body value", async () => {
    const data: Record<string, unknown> = {
      title: "t",
      status: "published",
      publishedAt: "1999-01-01T00:00:00.000Z",
    };
    const out = (await enforcePublishRole({
      req: reqWith(["publisher"]) as never,
      data,
      operation: "update",
      collection: {} as never,
      context: {} as never,
    })) as Record<string, unknown>;
    expect(out.status).toBe("published");
    expect(out.publishedAt).not.toBe("1999-01-01T00:00:00.000Z");
    expect(typeof out.publishedAt).toBe("string");
  });

  it("passes non-published statuses through", async () => {
    const data: Record<string, unknown> = { title: "t", status: "draft" };
    const out = (await enforcePublishRole({
      req: reqWith(["contributor"]) as never,
      data,
      operation: "create",
      collection: {} as never,
      context: {} as never,
    })) as Record<string, unknown>;
    expect(out.status).toBe("draft");
  });
});

describe("enforceMediaRights hook (§14.3)", () => {
  it("blocks publishing content that references restricted media", async () => {
    const data: Record<string, unknown> = {
      status: "published",
      image: "restricted-1",
    };
    await expect(
      enforceMediaRights({
        req: reqWith(["publisher"]) as never,
        data,
        operation: "update",
        collection: {} as never,
        context: {} as never,
      }),
    ).rejects.toThrow(/restricted media/);
  });

  it("allows publishing with approved media", async () => {
    const data: Record<string, unknown> = { status: "published", image: "approved-1" };
    const out = (await enforceMediaRights({
      req: reqWith(["publisher"]) as never,
      data,
      operation: "update",
      collection: {} as never,
      context: {} as never,
    })) as Record<string, unknown>;
    expect(out.status).toBe("published");
  });

  it("does not fire for unpublished docs", async () => {
    const data: Record<string, unknown> = { status: "draft", image: "restricted-1" };
    const out = (await enforceMediaRights({
      req: reqWith(["publisher"]) as never,
      data,
      operation: "update",
      collection: {} as never,
      context: {} as never,
    })) as Record<string, unknown>;
    expect(out.status).toBe("draft");
  });

  it("handles relationship arrays and object entries", async () => {
    const data: Record<string, unknown> = {
      status: "published",
      media: [{ id: "approved-1" }, "restricted-1"],
    };
    await expect(
      enforceMediaRights({
        req: reqWith(["publisher"]) as never,
        data,
        operation: "update",
        collection: {} as never,
        context: {} as never,
      }),
    ).rejects.toThrow(/restricted media/);
  });
});