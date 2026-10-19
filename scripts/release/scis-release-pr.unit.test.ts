import { expect, test } from "vitest";
import {
  closedIssueLines,
  prNumbers,
  releaseBody,
} from "./scis-release-pr.mjs";

test("reads PR numbers from squash merge subjects", () => {
  expect(
    prNumbers([
      "ci: move board cards on PR only (#52)",
      "chore: brand issue forms as SCIS (#54)",
      "Merge branch 'dev'",
      "ci: move board cards on PR only (#52)",
    ]),
  ).toEqual([52, 54]);
});

test("cut PR body has every section in order", () => {
  expect(
    releaseBody({
      kind: "cut",
      version: "0.3.0",
      released: "0.2.0",
      whatChanged: "### [0.3.0] - 2026-10-19 @ 00:13 PDT\n\n#### Added\n\n- A",
      issues: [45, 51, 45],
    }),
  ).toBe(
    [
      "## Summary",
      "- Cuts 0.3.0 on dev.\n- Squash merge only.",
      "## What changed",
      "### [0.3.0] - 2026-10-19 @ 00:13 PDT\n\n#### Added\n\n- A",
      "## Issues closed",
      "- #51\n- #45",
      "## Test plan",
      "- [x] Validate on this PR gates the merge",
    ].join("\n\n") + "\n",
  );
});

test("ship PR body names the replaced version and the E2E gate", () => {
  const body = releaseBody({
    kind: "ship",
    version: "0.3.0",
    released: "0.2.0",
    whatChanged: "### [0.3.0]",
    issues: [],
  });
  expect(body).toContain(
    "- Ships 0.3.0 to main, replacing 0.2.0.\n- Merge commit only.",
  );
  expect(body).not.toContain("## Issues");
  expect(body).toContain("- Merge commit only.\n\n## What changed");
  expect(body).toContain("### [0.3.0]\n\n## Test plan");
  expect(body).toContain("- [x] E2E on this PR gates the merge");
});

test("closed issues dedupe and sort descending", () => {
  expect(closedIssueLines([45, 51, 45, 7])).toEqual(["- #51", "- #45", "- #7"]);
  expect(closedIssueLines([])).toEqual([]);
});
