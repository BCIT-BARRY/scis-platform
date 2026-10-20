import { expect, test } from "vitest";
import { issueLabelPlan } from "./scis-issue-labels.mjs";

const form = (priority: string, area: string) =>
  `### Summary\n\nBroken\n\n### Priority\n\n${priority}\n\n### Area\n\n${area}\n\n### Screenshots\n\n_No response_`;

test("adds the priority and area labels from the form answers", () => {
  expect(
    issueLabelPlan(form("P2: normal work", "frontend: pages and components"), [
      "bug",
    ]),
  ).toEqual({ add: ["P2", "area:frontend"], remove: [] });
});

test("replaces other priority and area labels when the answer changes", () => {
  expect(
    issueLabelPlan(form("P1: blocks users", "docs: documentation"), [
      "P3",
      "P2",
      "area:infra",
      "enhancement",
    ]),
  ).toEqual({ add: ["P1", "area:docs"], remove: ["P3", "P2", "area:infra"] });
});

test("does nothing when the labels already match", () => {
  expect(
    issueLabelPlan(form("P0: production down", "backend: APIs and data"), [
      "P0",
      "area:backend",
    ]),
  ).toEqual({ add: [], remove: [] });
});

test("leaves issues without form answers untouched", () => {
  expect(issueLabelPlan("Plain text body", ["P3", "area:infra"])).toEqual({
    add: [],
    remove: [],
  });
  expect(
    issueLabelPlan(form("_No response_", "_No response_"), ["P3"]),
  ).toEqual({ add: [], remove: [] });
});

test("handles Windows line endings", () => {
  expect(
    issueLabelPlan(
      form("P3: minor polish", "infra: CI/CD and hosting").replaceAll(
        "\n",
        "\r\n",
      ),
      [],
    ),
  ).toEqual({ add: ["P3", "area:infra"], remove: [] });
});
