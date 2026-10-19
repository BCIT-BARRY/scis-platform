import { expect, test } from "vitest";
import { toCsv } from "./csv";

test("quotes commas and quotes", () => {
  expect(toCsv([["a,b", 'say "hi"']])).toBe('"a,b","say ""hi"""\r\n');
});

test("neutralizes spreadsheet formulas", () => {
  expect(toCsv([["=HYPERLINK(1)", "-5", "@x", "plain"]])).toBe(
    "'=HYPERLINK(1),'-5,'@x,plain\r\n",
  );
});
