import { afterEach, expect, test, vi } from "vitest";
import robots from "./robots";

afterEach(() => vi.unstubAllEnvs());

test("blocks every crawler outside production", () => {
  vi.stubEnv("VERCEL_ENV", "preview");
  expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
});

test("allows crawlers and lists the sitemap in production", () => {
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.example.org");
  expect(robots()).toMatchObject({
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://site.example.org/sitemap.xml",
  });
});
