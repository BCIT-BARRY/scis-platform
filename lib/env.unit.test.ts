import { afterEach, describe, expect, test, vi } from "vitest";
import { dataMode } from "@/lib/data";
import { sslFor } from "@/lib/db/ssl";
import { stripeMode } from "@/lib/stripe";
import { authMode, supabaseAdmin } from "@/lib/supabase";

const SERVICE_VARS = [
  "DATABASE_URL",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "STRIPE_SECRET_KEY",
];

function stubEnv(vercelEnv: string) {
  for (const name of SERVICE_VARS) vi.stubEnv(name, "");
  vi.stubEnv("VERCEL_ENV", vercelEnv);
}

afterEach(() => vi.unstubAllEnvs());

describe("without service variables", () => {
  test.each(["preview", "development", ""])(
    "VERCEL_ENV '%s' keeps demo mode",
    (vercelEnv) => {
      stubEnv(vercelEnv);
      expect(dataMode()).toBe("memory");
      expect(authMode()).toBe("local");
      expect(stripeMode()).toBe("direct");
    },
  );

  test("production fails closed", () => {
    stubEnv("production");
    expect(() => dataMode()).toThrow("DATABASE_URL is not set");
    expect(() => authMode()).toThrow("NEXT_PUBLIC_SUPABASE_URL is not set");
    expect(() => stripeMode()).toThrow("STRIPE_SECRET_KEY is not set");
  });
});

describe("the Supabase admin client", () => {
  const configure = (vercelEnv: string, secret: string) => {
    stubEnv(vercelEnv);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://x.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
    vi.stubEnv("SUPABASE_SECRET_KEY", secret);
  };

  test("production fails closed without the secret key", () => {
    configure("production", "");
    expect(() => supabaseAdmin()).toThrow("SUPABASE_SECRET_KEY is not set");
  });

  test("preview without the secret key is not configured", () => {
    configure("preview", "");
    expect(() => supabaseAdmin()).toThrow(
      "Supabase admin access is not configured",
    );
  });

  test("with the secret key it exposes the admin API", () => {
    configure("preview", "secret");
    expect(supabaseAdmin().auth.admin.inviteUserByEmail).toBeTypeOf("function");
  });
});

test("production with every variable set uses the real services", () => {
  stubEnv("production");
  vi.stubEnv("DATABASE_URL", "postgresql://u:p@db.example.test:5432/postgres");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://x.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_x");
  expect(dataMode()).toBe("postgres");
  expect(authMode()).toBe("supabase");
  expect(stripeMode()).toBe("stripe");
});

test("TLS is required for every host except local ones", () => {
  expect(sslFor("postgresql://u:p@db.example.test:5432/postgres")).toBe(
    "require",
  );
  expect(sslFor("postgresql://u:p@localhost:5432/postgres")).toBeUndefined();
  expect(sslFor("postgresql://u:p@127.0.0.1:54322/postgres")).toBeUndefined();
});
