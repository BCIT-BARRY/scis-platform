import { randomBytes } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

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
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // pnpm start moves next into its own process group, which Playwright cannot kill, so teardown hangs
    command: "node node_modules/next/dist/bin/next start",
    url: baseURL,
    reuseExistingServer: false,
    env: {
      SEED_SAMPLE_DATA: "true",
      ADMIN_EMAILS: "e2e-admin@example.com",
      SESSION_SECRET: randomBytes(32).toString("hex"),
    },
  },
});
