import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { BRAND } from "./brand";

const css = readFileSync("app/globals.css", "utf8");
const token = (name: string) =>
  css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i"))?.[1];

const TOKENS: Record<keyof typeof BRAND, string> = {
  paper: "paper",
  sand: "sand",
  ink: "ink",
  inkSoft: "ink-soft",
  pine: "pine",
  pineDeep: "pine-deep",
  leaf: "leaf",
  clay: "clay",
  claySoft: "clay-soft",
  blueSoft: "blue-soft",
  violetSoft: "violet-soft",
};

describe("BRAND", () => {
  test.each(Object.entries(TOKENS))("%s matches --%s", (key, name) => {
    expect(BRAND[key as keyof typeof BRAND]).toBe(token(name));
  });
});
