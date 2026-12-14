import { describe, expect, it } from "vitest";
import { MEDIA_MAX_BYTES, MEDIA_MIME_TYPES, validateMediaUpload } from "./collections/Media";

/** Minimal hook-args shape: the hook only reads req.file. */
function argsWithFile(file: unknown) {
  return { req: { file } } as never;
}

describe("Media upload validation (§14.3)", () => {
  it("allows listed mime types under the size cap", () => {
    expect(
      validateMediaUpload(argsWithFile({ mimetype: "image/jpeg", size: 1024 })),
    ).toBeUndefined();
    expect(
      validateMediaUpload(argsWithFile({ mimetype: "application/pdf", size: MEDIA_MAX_BYTES })),
    ).toBeUndefined();
  });

  it("rejects files over the 10 MiB cap", () => {
    expect(() =>
      validateMediaUpload(argsWithFile({ mimetype: "image/png", size: MEDIA_MAX_BYTES + 1 })),
    ).toThrow(/too large/i);
  });

  it("rejects unlisted mime types (SVG excluded — no wildcard image/*)", () => {
    expect(() =>
      validateMediaUpload(argsWithFile({ mimetype: "image/svg+xml", size: 500 })),
    ).toThrow(/not an allowed media type/);
    expect(() =>
      validateMediaUpload(argsWithFile({ mimetype: "text/html", size: 500 })),
    ).toThrow(/not an allowed media type/);
  });

  it("does not list SVG in the collection mime allowlist", () => {
    expect(MEDIA_MIME_TYPES).not.toContain("image/svg+xml");
    expect(MEDIA_MIME_TYPES).not.toContain("image/*");
  });

  it("passes when there is no file on the request", () => {
    expect(validateMediaUpload(argsWithFile(undefined))).toBeUndefined();
  });
});