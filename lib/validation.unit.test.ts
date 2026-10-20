import { describe, expect, test } from "vitest";
import type { z } from "zod";
import { fieldErrors } from "./forms";
import {
  loginSchema,
  newPasswordSchema,
  PASSWORD_RULES,
  profileSchema,
  resetRequestSchema,
  signupSchema,
} from "./validation";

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

  test("keeps accented letters", () => {
    expect(parse("Zoë Müller").success).toBe(true);
  });

  test.each([
    ["", "Please enter your name"],
    ["   ", "Please enter your name"],
    ["1234", "Use letters in your name"],
    ["- . -", "Use letters in your name"],
    ["a".repeat(101), "Keep your name under 100 characters"],
  ])("rejects %j", (name, message) => {
    expect(errorsOf(profileSchema, { name, postalCode: "" })).toEqual({
      name: message,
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
