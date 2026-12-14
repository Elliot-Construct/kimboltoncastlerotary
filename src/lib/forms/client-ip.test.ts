import { afterEach, describe, expect, it } from "vitest";
import { clientIp } from "./client-ip";

function headersWith(xff?: string, realIp?: string): Headers {
  const h = new Headers();
  if (xff !== undefined) h.set("x-forwarded-for", xff);
  if (realIp !== undefined) h.set("x-real-ip", realIp);
  return h;
}

describe("clientIp trusted-proxy model (§14.5)", () => {
  const original = process.env.TRUSTED_PROXY_HOPS;
  afterEach(() => {
    if (original === undefined) delete process.env.TRUSTED_PROXY_HOPS;
    else process.env.TRUSTED_PROXY_HOPS = original;
  });

  it("trusts the LAST XFF hop by default (the proxy-appended one)", () => {
    delete process.env.TRUSTED_PROXY_HOPS;
    expect(clientIp(headersWith("203.0.113.7, 198.51.100.9"))).toBe("198.51.100.9");
  });

  it("ignores spoofed leading hops", () => {
    delete process.env.TRUSTED_PROXY_HOPS;
    expect(clientIp(headersWith("1.2.3.4, 203.0.113.7, 198.51.100.9"))).toBe("198.51.100.9");
  });

  it("trusts N trailing hops when TRUSTED_PROXY_HOPS=N", () => {
    process.env.TRUSTED_PROXY_HOPS = "2";
    expect(clientIp(headersWith("1.2.3.4, 203.0.113.7, 198.51.100.9"))).toBe("203.0.113.7");
  });

  it("never trusts more hops than exist", () => {
    process.env.TRUSTED_PROXY_HOPS = "5";
    expect(clientIp(headersWith("1.2.3.4, 203.0.113.7"))).toBe("1.2.3.4");
  });

  it("falls back to X-Real-IP then unknown", () => {
    delete process.env.TRUSTED_PROXY_HOPS;
    expect(clientIp(headersWith(undefined, "198.51.100.2"))).toBe("198.51.100.2");
    expect(clientIp(headersWith())).toBe("unknown");
  });

  it("treats garbage TRUSTED_PROXY_HOPS as 1", () => {
    process.env.TRUSTED_PROXY_HOPS = "abc";
    expect(clientIp(headersWith("1.2.3.4, 198.51.100.9"))).toBe("198.51.100.9");
    process.env.TRUSTED_PROXY_HOPS = "0";
    expect(clientIp(headersWith("1.2.3.4, 198.51.100.9"))).toBe("198.51.100.9");
  });
});