import { expect, test } from "vitest";
import { contributionsCsv, toCsv } from "./csv";

test("quotes commas and quotes", () => {
  expect(toCsv([["a,b", 'say "hi"']])).toBe('"a,b","say ""hi"""\r\n');
});

test("neutralizes spreadsheet formulas", () => {
  expect(toCsv([["=HYPERLINK(1)", "-5", "@x", "plain"]])).toBe(
    "'=HYPERLINK(1),'-5,'@x,plain\r\n",
  );
});

test("exports contributions with a header and dollar amounts", () => {
  expect(
    contributionsCsv([
      {
        createdAt: new Date("2026-07-04T18:30:00Z"),
        name: "Pat, Lee",
        email: "pat@example.test",
        amountCents: 2550,
        frequency: "monthly",
      },
    ]),
  ).toBe(
    'Date,Name,Email,Amount (CAD),Frequency\r\n2026-07-04,"Pat, Lee",pat@example.test,25.50,monthly\r\n',
  );
});

test("exports only the header when there are no contributions", () => {
  expect(contributionsCsv([])).toBe(
    "Date,Name,Email,Amount (CAD),Frequency\r\n",
  );
});
