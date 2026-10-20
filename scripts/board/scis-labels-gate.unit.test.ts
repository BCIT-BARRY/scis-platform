import { expect, test } from "vitest";
import { labelProblems } from "./scis-labels-gate.mjs";

test("passes with one priority and an area label", () => {
  expect(labelProblems(["P2", "area:infra", "bug"])).toEqual([]);
  expect(labelProblems(["P0", "area:docs", "area:frontend"])).toEqual([]);
});

test("asks for both labels when neither is present", () => {
  const problems = labelProblems(["bug"]);
  expect(problems[0]).toContain("P0, P1, P2 or P3");
  expect(problems[1]).toContain("area:frontend, area:backend");
  expect(problems.at(-1)).toContain("Closes #N");
});

test("asks only for the missing area label", () => {
  expect(labelProblems(["P1"])).toHaveLength(2);
  expect(labelProblems(["P1"])[0]).toContain("area label");
});

test("rejects two priority labels", () => {
  expect(labelProblems(["P1", "P3", "area:docs"])[0]).toContain("P1, P3");
});
