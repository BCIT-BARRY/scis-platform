import { expect, test } from "vitest";
import { treeEntries } from "./scis-release-commit.mjs";

test("turns staged changes into tree entries", () => {
  expect(
    treeEntries(
      "M\tCHANGELOG.md\nD\t.changeset/a.md\n",
      (path: string) => `<${path}>`,
    ),
  ).toEqual([
    {
      path: "CHANGELOG.md",
      mode: "100644",
      type: "blob",
      content: "<CHANGELOG.md>",
    },
    { path: ".changeset/a.md", mode: "100644", type: "blob", sha: null },
  ]);
});
