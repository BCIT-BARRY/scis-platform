import { expect, type Page, type TestInfo } from "@playwright/test";

export const SAMPLE_SUPPORTER = {
  name: "Jamie Chen",
  email: "jamie@example.com",
  password: "sample-password",
};

export const PASSWORD = "correct-horse-battery";

export const emailFor = (testInfo: TestInfo, who = "user") =>
  `${who}-${testInfo.testId}-${testInfo.retry}@example.com`;

export async function signUp(
  page: Page,
  {
    name,
    email,
    password = PASSWORD,
  }: { name: string; email: string; password?: string },
) {
  await page.goto("/signup");
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

export async function logIn(
  page: Page,
  { email, password }: { email: string; password: string },
) {
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

export const alert = (page: Page) =>
  page.getByRole("alert").and(page.locator(".alert"));

export const E2E_WEBHOOK_SECRET = "whsec_e2e_signing_secret";
