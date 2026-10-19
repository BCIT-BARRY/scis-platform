import { expect, test } from "vitest";
import { syncPlan, titleLabels } from "./scis-pr-labels.mjs";

test("keeps only the highest priority when issues disagree", () => {
  expect(syncPlan([], ["P3", "area:infra", "P2", "bug"])).toEqual({
    add: ["area:infra", "P2", "bug"],
    remove: [],
  });
});

test("falls back to the PR title type when no issue is referenced", () => {
  expect(titleLabels("feat: add map")).toEqual(["enhancement"]);
  expect(titleLabels("fix(ci): show version")).toEqual(["bug"]);
  expect(titleLabels("ci: add gates")).toEqual(["area:infra"]);
  expect(titleLabels("docs: explain gates")).toEqual(["area:docs"]);
  expect(titleLabels("chore: tidy")).toEqual([]);
});

test("copies type, priority and area labels from referenced issues", () => {
  expect(
    syncPlan(["dependencies"], ["bug", "P2", "area:infra", "documentation"]),
  ).toEqual({ add: ["bug", "P2", "area:infra"], remove: [] });
});

test("drops mirrored labels the issues no longer carry, keeps the rest", () => {
  expect(
    syncPlan(["P1", "area:frontend", "dependencies"], ["P2", "area:frontend"]),
  ).toEqual({ add: ["P2"], remove: ["P1"] });
});
