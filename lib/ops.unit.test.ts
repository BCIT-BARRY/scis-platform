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
});
