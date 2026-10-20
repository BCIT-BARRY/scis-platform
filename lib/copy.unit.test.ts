import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";

// Unbuilt features show the "Coming soon" tag; hedging prose reads unfinished.
const HEDGES =
  /in development|being finali[sz]ed|being defined|future phase|not connected yet|not live yet|[>"]\s*placeholder\b|plain language summary/i;

const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sources(path);
    return /\.tsx?$/.test(entry.name) && !entry.name.includes(".test.")
      ? [path]
      : [];
  });

test("user facing copy has no hedging phrases", () => {
  const hits = ["app", "components", "lib"].flatMap(sources).flatMap((file) =>
    readFileSync(file, "utf8")
      .split("\n")
      .filter((line) => !line.trim().startsWith("//") && HEDGES.test(line))
      .map((line) => `${file}: ${line.trim()}`),
  );
  expect(hits).toEqual([]);
});
