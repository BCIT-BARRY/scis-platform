import { describe, expect, test } from "vitest";
import { isForward, matchItems, parseRefs } from "./scis-board.mjs";

describe("matchItems", () => {
  const items = [
    {
      id: "a",
      type: "ISSUE",
      title: "Board automation check",
      status: "Backlog",
    },
    {
      id: "b",
      type: "PULL_REQUEST",
      title: "Board automation check",
      status: null,
    },
    {
      id: "c",
      type: "ISSUE",
      title: "Board automation checks",
      status: "Backlog",
    },
  ];

  test("matches issues by exact title only", () => {
    expect(
      matchItems(items, "Board automation check").map(
        (item: { id: string }) => item.id,
      ),
    ).toEqual(["a"]);
  });

  test("returns nothing for an unknown title", () => {
    expect(matchItems(items, "Missing")).toEqual([]);
  });
});

describe("parseRefs", () => {
  test("reads single and multiple references", () => {
    expect(parseRefs("Refs #12")).toEqual([12]);
    expect(parseRefs("refs #3, #4\nRef #5")).toEqual([3, 4, 5]);
  });

  test("reads closing keywords", () => {
    expect(parseRefs("Closes #10\nfixes #11, #12\nResolved #13")).toEqual([
      10, 11, 12, 13,
    ]);
  });

  test("ignores bare numbers", () => {
    expect(parseRefs("See #9.")).toEqual([]);
  });

  test("handles an empty body", () => {
    expect(parseRefs(null)).toEqual([]);
  });

  test("deduplicates", () => {
    expect(parseRefs("Refs #7 Refs #7")).toEqual([7]);
  });
});

describe("isForward", () => {
  test("moves only forward", () => {
    expect(isForward("Backlog", "In Progress")).toBe(true);
    expect(isForward("In Staging", "In Progress")).toBe(false);
    expect(isForward("In Progress", "In Progress")).toBe(false);
  });

  test("treats no status as Backlog", () => {
    expect(isForward(null, "In Progress")).toBe(true);
    expect(isForward(null, "Backlog")).toBe(false);
  });
});
