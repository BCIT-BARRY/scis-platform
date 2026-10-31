import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { unsubscribeAddress, unsubscribeToken } from "./unsubscribe";

beforeEach(() => vi.stubEnv("SESSION_SECRET", "test-secret"));
afterEach(() => vi.unstubAllEnvs());

test("a token verifies back to the lowercased address", () => {
  const token = unsubscribeToken("Pat@Example.org");
  expect(token).not.toBeNull();
  expect(unsubscribeAddress(token!)).toBe("pat@example.org");
});

test("a tampered address, signature or shape is rejected", () => {
  const [encoded, signature] = unsubscribeToken("pat@example.org")!.split(".");
  const other = Buffer.from("sam@example.org").toString("base64url");
  expect(unsubscribeAddress(`${other}.${signature}`)).toBeNull();
  expect(unsubscribeAddress(`${encoded}.${signature}x`)).toBeNull();
  expect(unsubscribeAddress(`${encoded}.${signature}.extra`)).toBeNull();
  expect(unsubscribeAddress(encoded)).toBeNull();
  expect(unsubscribeAddress("")).toBeNull();
});

test("a token signed with another secret is rejected", () => {
  const token = unsubscribeToken("pat@example.org")!;
  vi.stubEnv("SESSION_SECRET", "other-secret");
  expect(unsubscribeAddress(token)).toBeNull();
});

test("a production deploy without a secret issues no token", () => {
  vi.stubEnv("SESSION_SECRET", "");
  vi.stubEnv("NODE_ENV", "production");
  expect(unsubscribeToken("pat@example.org")).toBeNull();
});
