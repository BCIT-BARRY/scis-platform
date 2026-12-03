import { randomBytes } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";
import { E2E_WEBHOOK_SECRET } from "./e2e/helpers";

const isCI = !!process.env.CI;
const baseURL = `http://localhost:${process.env.PORT ?? 3000}`;

export default defineConfig({
  testDir: "./e2e",
  forbidOnly: isCI,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      testIgnore: /admin\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    // Admin decisions change public listings on the shared server, so they run last
    {
      name: "admin",
      testMatch: /admin\.spec\.ts/,
      dependencies: ["chromium"],
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    // pnpm start moves next into its own process group, which Playwright cannot kill, so teardown hangs
    command: "node node_modules/next/dist/bin/next start",
    url: baseURL,
    reuseExistingServer: false,
    env: {
      E2E_TESTING: "true",
      SEED_SAMPLE_DATA: "true",
      FORM_MIN_FILL_MS: "0",
      THROTTLE_IP_MAX: "1000",
      STRIPE_WEBHOOK_SECRET: E2E_WEBHOOK_SECRET,
      ADMIN_EMAILS: "e2e-admin@example.com",
      SESSION_SECRET: randomBytes(32).toString("hex"),
    },
  },
});
