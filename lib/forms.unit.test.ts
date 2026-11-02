import { afterEach, expect, test, vi } from "vitest";
import {
  contributionSchema,
  proposalSchema,
  supportSchema,
} from "./validation";
import { looksAutomated, parseForm } from "./forms";

afterEach(() => vi.unstubAllEnvs());

const NOW = 1_000_000;
const human = { $startedAt: String(NOW - 5000) };

test("a form filled in over two seconds with an empty honeypot passes", () => {
  expect(looksAutomated(form(human), NOW)).toBe(false);
});

test.each([
  ["a filled honeypot", { ...human, website: "https://spam.example" }],
  ["a submit under two seconds", { $startedAt: String(NOW - 1999) }],
  ["a missing timestamp", {}],
  ["a garbled timestamp", { $startedAt: "soon" }],
  ["a timestamp in the future", { $startedAt: String(NOW + 5000) }],
])("%s is treated as automated", (_, entries) => {
  expect(looksAutomated(form(entries), NOW)).toBe(true);
});

test("the minimum fill time can be lowered by env", () => {
  vi.stubEnv("FORM_MIN_FILL_MS", "0");
  expect(looksAutomated(form({ $startedAt: String(NOW) }), NOW)).toBe(false);
});

test("parseForm rejects an automated post with a generic message", () => {
  vi.stubEnv("NODE_ENV", "production");
  const result = parseForm(
    supportSchema(false),
    form({ name: "Jamie", email: "jamie@example.com", website: "x" }),
  );
  expect(!result.ok && result.state).toMatchObject({
    status: "error",
    message: "Something went wrong. Please wait a moment and try again.",
  });
  expect(!result.ok && result.state.values).not.toHaveProperty("website");
});

const form = (entries: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
};

test("support form normalizes postal code and email", () => {
  const result = parseForm(
    supportSchema(true),
    form({
      name: "Jamie Lee",
      email: " Jamie@Example.com ",
      postalCode: "v8t1a1",
      consent: "on",
    }),
  );
  expect(result.ok && result.data).toMatchObject({
    email: "jamie@example.com",
    postalCode: "V8T 1A1",
  });
});

test("support form reports each invalid field once and echoes values", () => {
  const result = parseForm(
    supportSchema(true),
    form({ name: "", email: "nope", postalCode: "12345" }),
  );
  expect(result.ok).toBe(false);
  if (result.ok) return;
  expect(result.state.errors).toEqual({
    name: "Please enter your name",
    email: "Enter a valid email address",
    postalCode: "Enter a valid Canadian postal code",
    consent: "Please agree before continuing",
  });
  expect(result.state.values?.email).toBe("nope");
});

test("contribution prefers a custom amount over the preset", () => {
  const base = {
    preset: "25",
    frequency: "monthly",
    name: "Jamie",
    email: "jamie@example.com",
  };
  const custom = parseForm(contributionSchema, form({ ...base, custom: "40" }));
  expect(custom.ok && custom.data.amount).toBe(40);

  const invalid = parseForm(
    contributionSchema,
    form({ ...base, custom: "12.5" }),
  );
  expect(invalid.ok).toBe(false);
});

test.each([
  { custom: "1e3" },
  { custom: "0x10" },
  { custom: "", preset: "1e3" },
])("contribution rejects amounts that are not plain digits: %o", (amounts) => {
  const result = parseForm(
    contributionSchema,
    form({
      preset: "25",
      frequency: "once",
      name: "Jamie",
      email: "jamie@example.com",
      ...amounts,
    }),
  );
  expect(result.ok).toBe(false);
});

test("form values drop null bytes", () => {
  const result = parseForm(
    supportSchema(false),
    form({
      name: "Ja\0mie",
      email: "jamie@example.com\0",
      postalCode: "",
      consent: "on",
    }),
  );
  expect(result.ok && result.data).toMatchObject({
    name: "Jamie",
    email: "jamie@example.com",
  });
});

test("proposal rejects an unknown initiative type", () => {
  const result = parseForm(
    proposalSchema,
    form({ name: "X", type: "casino", city: "Nelson, BC", description: "" }),
  );
  expect(!result.ok && result.state.errors?.type).toBe("Please choose a type");
});
