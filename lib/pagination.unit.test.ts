import { expect, test } from "vitest";
import { paginate } from "./pagination";

const items = Array.from({ length: 50 }, (_, i) => i);

test("a page holds 24 items and the last page holds the rest", () => {
  expect(paginate(items, "1").items).toHaveLength(24);
  expect(paginate(items, "3")).toMatchObject({ page: 3, pages: 3 });
  expect(paginate(items, "3").items).toEqual([48, 49]);
});

test.each([undefined, "", "0", "-2", "1.5", "abc", ["2"]])(
  "page %j falls back to the first page",
  (requested) => {
    expect(paginate(items, requested).page).toBe(1);
  },
);

test("a page past the end clamps to the last page", () => {
  expect(paginate(items, "99").page).toBe(3);
});

test("an empty list has one empty page", () => {
  expect(paginate([], "4")).toEqual({ items: [], page: 1, pages: 1 });
});
