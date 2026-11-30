import { describe, expect, test } from "vitest";
import type { z } from "zod";
import { fieldErrors } from "./forms";
import {
  loginSchema,
  newPasswordSchema,
  PASSWORD_RULES,
  profileSchema,
  proposalSchema,
  resetRequestSchema,
  signupSchema,
} from "./validation";

const ZERO_WIDTH = String.fromCodePoint(0x200b, 0x200d, 0xfeff);
const LONGEST_WORD = "Abcdefghij".repeat(3);
const CHARACTERS =
  "Use only letters, spaces, apostrophes, hyphens and periods in your name";
const LETTERS = "Use at least 2 letters in your name";
const REPEATED = "Check your name for repeated letters";
const WORD = "Keep each part of your name to 30 characters or fewer";

const errorsOf = (schema: z.ZodType, value: unknown) => {
  const result = schema.safeParse(value);
  return result.success ? {} : fieldErrors(result.error);
};

describe("email", () => {
  const parse = (email: string) => resetRequestSchema.safeParse({ email });

  test("trims and lowercases", () => {
    expect(parse("  Jamie@Example.COM ").data?.email).toBe("jamie@example.com");
  });

  test.each([
    "jamie lee@example.com",
    "jamie@exa mple.com",
    "jamie@example.com x",
    "jam ie@example.com",
    "jamie@\texample.com",
  ])("rejects whitespace inside %j with the invalid message", (email) => {
    expect(errorsOf(resetRequestSchema, { email })).toEqual({
      email: "Enter a valid email address",
    });
  });

  test("asks for an address when empty", () => {
    expect(errorsOf(resetRequestSchema, { email: "   " })).toEqual({
      email: "Enter your email address",
    });
  });
});

describe("name", () => {
  const parse = (name: string) =>
    profileSchema.safeParse({ name, postalCode: "" });

  test("trims and collapses repeated inner spaces", () => {
    expect(parse("  Jamie   Lee \t Smith ").data?.name).toBe("Jamie Lee Smith");
  });

  test.each([
    "Jo",
    "Zoë Müller",
    "Mary-Jane O'Neil",
    "Mary O’Neil",
    "José Álvarez",
    "Nguyễn Văn An",
    "J. R. Smith",
    "Aaron Leee",
    LONGEST_WORD,
  ])("accepts %j", (name) => {
    expect(parse(name).success).toBe(true);
  });

  test.each([
    ["", "Please enter your name"],
    ["   ", "Please enter your name"],
    [ZERO_WIDTH, "Please enter your name"],
    ["a", LETTERS],
    ["- . -", LETTERS],
    ["1234", CHARACTERS],
    ["12345", CHARACTERS],
    ["<script>", CHARACTERS],
    ["Jamie_Lee", CHARACTERS],
    ["a".repeat(44), REPEATED],
    ["Aaaaa", REPEATED],
    ["Jamie Leeee", REPEATED],
    ["a".repeat(61), "Keep your name under 60 characters"],
    [`${LONGEST_WORD}k Lee`, WORD],
  ])("rejects %j", (name, message) => {
    expect(errorsOf(profileSchema, { name, postalCode: "" })).toEqual({
      name: message,
    });
  });
});

describe("free text", () => {
  const proposal = { type: "tool", city: "Victoria", description: "" };
  const errors = (fields: Record<string, string>) =>
    errorsOf(proposalSchema, { ...proposal, name: "Tool Library", ...fields });

  test("strips zero width characters and collapses whitespace", () => {
    const result = proposalSchema.safeParse({
      ...proposal,
      name: `Tool${ZERO_WIDTH}   Library`,
      description: "One  line\n\n\nNext   line",
    });
    expect(result.data).toMatchObject({
      name: "Tool Library",
      description: "One line\nNext line",
    });
  });
  test.each([
    ["name", "", "Please give your initiative a name"],
    ["name", ZERO_WIDTH, "Please give your initiative a name"],
    ["name", "12345", "Use some letters"],
    ["name", "Wooooow", "Remove the repeated characters"],
    ["name", "a".repeat(101), "Keep this under 100 characters"],
    ["city", "Vic!!!!", "Remove the repeated characters"],
    ["city", "Nowhere", "Please enter a valid Canadian City."],
    ["description", "!".repeat(10), "Use some letters"],
    ["description", `ok${"!".repeat(10)}`, "Remove the repeated characters"],
    ["description", "Wow!!!!!!!!!", undefined],
    ["description", "a".repeat(2001), "Keep this under 2000 characters"],
  ])("%s %j gives %j", (field, value, message) => {
    expect(errors({ [field]: value })[field]).toBe(message);
  });
});

describe("email limits", () => {
  test("rejects an address over 254 characters", () => {
    const email = `${"a".repeat(250)}@example.com`;
    expect(errorsOf(resetRequestSchema, { email })).toEqual({
      email: "Keep your email under 254 characters",
    });
  });
});

describe("password limits", () => {
  const signup = {
    name: "Jamie",
    email: "jamie@example.com",
    role: "supporter",
    postalCode: "",
  };
  const errorFor = (password: string) =>
    errorsOf(signupSchema, { ...signup, password }).password;

  test.each([
    ["        ", "Use more than spaces in your password"],
    ["Jamie@Example.com", "Choose a password that is not your email address"],
    ["x".repeat(73), "Keep your password under 72 characters"],
    [
      "é".repeat(40),
      "Use a shorter password. Accented letters and emoji count extra.",
    ],
    ["x".repeat(72), undefined],
  ])("%j gives %j", (password, message) => {
    expect(errorFor(password)).toBe(message);
  });

  test("login accepts any content up to the long bound", () => {
    const login = (password: string) =>
      errorsOf(loginSchema, { email: "a@b.co", password });
    expect(login("x".repeat(100))).toEqual({});
    expect(login("        ")).toEqual({});
    expect(login("x".repeat(129))).toEqual({
      password: "That password is too long",
    });
  });
});

describe("postal code letters", () => {
  test.each(["D1A 1A1", "W1A 1A1", "V8X 2U6"])("rejects %j", (postalCode) => {
    expect(errorsOf(profileSchema, { name: "Jamie", postalCode })).toEqual({
      postalCode: "Enter a valid Canadian postal code",
    });
  });
});

describe("postal code", () => {
  const parse = (postalCode: string) =>
    profileSchema.safeParse({ name: "Jamie", postalCode });

  test.each([
    ["v8x2p6", "V8X 2P6"],
    [" V8X  2P6 ", "V8X 2P6"],
    ["V8X 2P6", "V8X 2P6"],
    ["", ""],
  ])("normalizes %j to %j", (input, expected) => {
    expect(parse(input).data?.postalCode).toBe(expected);
  });

  test.each(["12345", "V8X 2P", "V8X 2P66", "8VX 2P6", "V8X-2P6"])(
    "rejects %j",
    (postalCode) => {
      expect(errorsOf(profileSchema, { name: "Jamie", postalCode })).toEqual({
        postalCode: "Enter a valid Canadian postal code",
      });
    },
  );
});

describe("password", () => {
  const signup = {
    name: "Jamie",
    email: "jamie@example.com",
    role: "supporter",
    postalCode: "",
  };

  test("requires the same eight characters the requirement list shows", () => {
    expect(PASSWORD_RULES.map((rule) => rule.label)).toEqual([
      "At least 8 characters",
    ]);
    expect(PASSWORD_RULES[0].met("1234567")).toBe(false);
    expect(PASSWORD_RULES[0].met("12345678")).toBe(true);
    expect(errorsOf(signupSchema, { ...signup, password: "1234567" })).toEqual({
      password: "Use at least 8 characters",
    });
    expect(
      signupSchema.safeParse({ ...signup, password: "12345678" }).success,
    ).toBe(true);
  });

  test("login only asks for a password", () => {
    expect(errorsOf(loginSchema, { email: "a@b.co", password: "" })).toEqual({
      password: "Enter your password",
    });
  });

  test("new password needs a matching confirmation", () => {
    expect(
      errorsOf(newPasswordSchema, { password: "12345678", confirm: "" }),
    ).toEqual({ confirm: "Confirm your new password" });
    expect(
      errorsOf(newPasswordSchema, { password: "12345678", confirm: "1234567" }),
    ).toEqual({ confirm: "Passwords do not match" });
  });
});
