import { expect, test } from "@playwright/test";

test("header Log in and Get started are live links", async ({ page }) => {
  await page.goto("/");
  const header = page.getByRole("banner");

  await expect(header.getByRole("link", { name: "Log in" })).toHaveAttribute(
    "href",
    "/login",
  );
  await expect(
    header.getByRole("link", { name: "Get started" }),
  ).toHaveAttribute("href", "/signup");
  await expect(header.locator("[aria-disabled='true']")).toHaveCount(0);
});

test("login page renders its form", async ({ page }) => {
  const response = await page.goto("/login");

  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { level: 1, name: "Log in" }),
  ).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Password", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
});

test("signup page renders its form", async ({ page }) => {
  const response = await page.goto("/signup");

  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { level: 1, name: "Create your account" }),
  ).toBeVisible();
  await expect(page.getByLabel("Full name")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Create account" }),
  ).toBeVisible();
});

test("a signed out visitor to the dashboard is sent to log in", async ({
  page,
}) => {
  await page.goto("/dashboard");

  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard$/);
});
