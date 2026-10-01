import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("home page serves SCIS content and metadata", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("SCIS Platform");
  await expect(
    page.getByRole("heading", { level: 1, name: "SCIS Platform" }),
  ).toBeVisible();
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "SCIS Platform",
  );
});

test("home page has no WCAG 2.1 AA violations", async ({ page }) => {
  await page.goto("/");

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});

test("unknown route returns 404", async ({ page }) => {
  const response = await page.goto("/does-not-exist");

  expect(response?.status()).toBe(404);
});
