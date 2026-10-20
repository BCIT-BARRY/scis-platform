import { describe, expect, test } from "vitest";
import { OG_SECTIONS, titleSize } from "./og";

describe("titleSize", () => {
  test("shrinks as the title grows", () => {
    const sizes = [
      "a".repeat(10),
      "a".repeat(20),
      "a".repeat(40),
      "a".repeat(70),
    ].map(titleSize);
    expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
    expect(new Set(sizes).size).toBe(4);
  });
});

describe("OG_SECTIONS", () => {
  test.each(Object.entries(OG_SECTIONS))(
    "%s uses four distinct photos",
    (_, { photos }) => {
      expect(new Set(photos).size).toBe(4);
    },
  );
});
