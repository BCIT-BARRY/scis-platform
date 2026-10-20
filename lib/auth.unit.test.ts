import { expect, test, vi } from "vitest";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
const { safeNext, homeFor } = await import("./auth");

test("safeNext keeps same site paths and rejects open redirects", () => {
  expect(safeNext("/organizer/initiatives/new")).toBe(
    "/organizer/initiatives/new",
  );
  expect(safeNext("//evil.example")).toBe("/dashboard");
  expect(safeNext("/\\evil.example")).toBe("/dashboard");
  expect(safeNext("https://evil.example")).toBe("/dashboard");
  expect(safeNext(undefined, "/admin")).toBe("/admin");
});

test("homeFor sends each role to its own portal", () => {
  expect(homeFor("supporter")).toBe("/dashboard");
  expect(homeFor("organizer")).toBe("/organizer");
  expect(homeFor("admin")).toBe("/admin");
});

test("safeNext rejects control characters browsers strip from URLs", () => {
  expect(safeNext("/\t/evil.example")).toBe("/dashboard");
  expect(safeNext("/\n/evil.example")).toBe("/dashboard");
  expect(safeNext("/\r\evil.example")).toBe("/dashboard");
  expect(safeNext("/profile?tab=1")).toBe("/profile?tab=1");
});
