import { describe, expect, test } from "vitest";
import { assertSampleSeedAllowed } from "./seed-guard";

const local = "postgres://postgres:postgres@127.0.0.1:54322/postgres";

describe("assertSampleSeedAllowed", () => {
  test.each([
    local,
    "postgres://u:p@localhost:5432/scis",
    "postgresql://u:p@localhost/scis?sslmode=disable",
  ])("allows %s outside production", (url) => {
    expect(() => assertSampleSeedAllowed(url, "development")).not.toThrow();
    expect(() => assertSampleSeedAllowed(url, undefined)).not.toThrow();
  });

  test("refuses a local database when NODE_ENV is production", () => {
    expect(() => assertSampleSeedAllowed(local, "production")).toThrow(
      /NODE_ENV is production/,
    );
  });

  test.each([
    "postgres://u:p@db.abcdefgh.supabase.co:5432/postgres",
    "postgres://u:p@aws-0-us-east-1.pooler.supabase.com:6543/postgres",
    "postgres://u:p@localhost.evil.example/scis",
    "postgres://u:p@10.0.0.5/scis",
    "postgres://u:p@[::1]:5432/scis",
  ])("refuses remote host in %s", (url) => {
    expect(() => assertSampleSeedAllowed(url, "development")).toThrow(
      /not localhost or 127\.0\.0\.1/,
    );
  });

  test("refuses a database url that does not parse", () => {
    expect(() => assertSampleSeedAllowed("not a url", "development")).toThrow(
      /not a valid URL/,
    );
  });
});
