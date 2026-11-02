import { describe, expect, it } from "vitest";
import { scrub } from "./ops";

describe("scrub", () => {
  it("drops query and fragment from url fields", () => {
    expect(scrub("page_url", "/auth/callback?code=abc#x")).toBe(
      "/auth/callback",
    );
    expect(scrub("referrer", "https://a.test/p?token=1")).toBe(
      "https://a.test/p",
    );
  });

  it("redacts secret params inside free text", () => {
    expect(scrub("error_stack", "at /x?access_token=abc&ok=1")).toBe(
      "at /x?access_token=[redacted]&ok=1",
    );
  });

  it("bares nested client href and action", () => {
    expect(
      scrub("client", { href: "/reset?token=t", action: "/a?b=1", n: 2 }),
    ).toEqual({ href: "/reset", action: "/a", n: 2 });
  });

  it("redacts bearer tokens, jwts, emails and json secrets", () => {
    const text =
      'Bearer abc.def eyJhbGci.eyJzdWIi.sig a@b.test {"password":"hunter2"}';
    const out = scrub("error_message", text) as string;
    expect(out).not.toMatch(/abc\.def|eyJhbGci|a@b\.test|hunter2/);
  });

  it("walks nested values and stops at the depth limit", () => {
    const deep = { a: { b: { c: { d: { e: "x@y.test" } } } } };
    expect(JSON.stringify(scrub("client", deep))).not.toContain("x@y.test");
    expect(
      scrub("client", { list: ["/p?token=1"], href: "/q?code=2" }),
    ).toEqual({ list: ["/p?token=[redacted]"], href: "/q" });
  });

  it("caps free text length", () => {
    expect((scrub("error_stack", "x".repeat(9000)) as string).length).toBe(
      4000,
    );
  });
});
