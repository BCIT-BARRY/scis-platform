import { expect, test } from "vitest";
import {
  caretAfterFormat,
  collapseSpaces,
  formatPostalCode,
  MASKS,
  stripWhitespace,
} from "./input";

test("stripWhitespace removes every kind of whitespace", () => {
  expect(stripWhitespace(" a b\tc\nd e ")).toBe("abcde");
});

test("collapseSpaces trims and squeezes inner runs", () => {
  expect(collapseSpaces("  Jamie   Lee \t Smith ")).toBe("Jamie Lee Smith");
});

test.each([
  ["", ""],
  ["v", "V"],
  ["v8x", "V8X"],
  ["v8x2", "V8X 2"],
  ["V8X2P6", "V8X 2P6"],
  ["v8x  2p6", "V8X 2P6"],
  ["V8X-2P6", "V8X 2P6"],
  ["V8X 2P6 extra", "V8X 2P6"],
])("formatPostalCode(%j) is %j", (input, expected) => {
  expect(formatPostalCode(input)).toBe(expected);
});

test("postal and email masks filter typed characters", () => {
  expect(MASKS.postalCode.filter("v 8-")).toBe("V8");
  expect(MASKS.email.filter("a b@c.d")).toBe("ab@c.d");
  expect(MASKS.wholeNumber.filter("$1,2.5")).toBe("125");
});

test("caret stays after the same significant character when a space is inserted", () => {
  const keeps = (char: string) => /[a-z0-9]/i.test(char);
  expect(caretAfterFormat("V8X2", 4, "V8X 2", keeps)).toBe(5);
  expect(caretAfterFormat("V8X2P6", 3, "V8X 2P6", keeps)).toBe(3);
  expect(caretAfterFormat("V8X2P6", 0, "V8X 2P6", keeps)).toBe(0);
});
