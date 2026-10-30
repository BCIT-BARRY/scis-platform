import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import type { NextConfig } from "next";
import { repository, version } from "./package.json";

const heading = `## [${version}] - `;
const releasedAt =
  readFileSync("CHANGELOG.md", "utf8")
    .split(/\r?\n/)
    .find((line) => line.startsWith(heading))
    ?.slice(heading.length)
    .trim() ?? "";

function commitSha() {
  if (process.env.VERCEL_GIT_COMMIT_SHA)
    return process.env.VERCEL_GIT_COMMIT_SHA;
  try {
    return execSync("git rev-parse HEAD", { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

const scriptSrc = [
  "'self'",
  "'unsafe-inline'",
  "https://maps.googleapis.com",
  "https://maps.gstatic.com",
  ...(process.env.NODE_ENV === "development" ? ["'unsafe-eval'"] : []),
];

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src ${scriptSrc.join(" ")}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://maps.gstatic.com",
  "img-src 'self' data: blob: https://*.googleapis.com https://*.gstatic.com https://*.google.com https://*.ggpht.com",
  "connect-src 'self' https://*.supabase.co https://*.googleapis.com https://*.google.com https://maps.gstatic.com",
  "font-src 'self' https://fonts.gstatic.com",
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://checkout.stripe.com",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(self)",
  },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_RELEASED_AT: releasedAt,
    NEXT_PUBLIC_COMMIT_SHA: commitSha(),
    NEXT_PUBLIC_REPOSITORY_URL: repository.url,
  },
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  images: {
    qualities: [75, 90],
    deviceSizes: [390, 640, 750, 828, 1080, 1200, 1440, 1920, 2560],
  },
};

export default nextConfig;
