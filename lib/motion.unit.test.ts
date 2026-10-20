import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BLOCK_SELECTOR } from "@/lib/motion";

const squash = (value: string) => value.replace(/\s+/g, "");

describe("page motion selector", () => {
  it("matches the block rule in globals.css", () => {
    const css = squash(readFileSync("app/globals.css", "utf8"));
    expect(css).toContain(squash(BLOCK_SELECTOR));
  });
});
