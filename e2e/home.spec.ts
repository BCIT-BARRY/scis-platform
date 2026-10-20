import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("home page serves SCIS content and metadata", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("Sharing & Circular");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Building a circular future together",
    }),
  ).toBeVisible();
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "Sharing & Circular",
  );
});

test("home page leads to initiatives and the proposal path", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("main")
    .getByRole("link", { name: "Browse initiatives" })
    .first()
    .click();
  await expect(page).toHaveURL(/\/initiatives$/);

  await page.goto("/");
  await page
    .getByRole("main")
    .getByRole("link", { name: "Propose an initiative", exact: true })
    .click();
  await expect(page).toHaveURL(/\/start$/);
});

const ROUTES = [
  "/",
  "/initiatives",
  "/initiatives/fernwood-tool-library",
  "/initiatives/fernwood-tool-library/contribute",
  "/initiatives/fernwood-tool-library/help?kind=volunteer",
  "/start",
  "/how-it-works",
  "/incubator",
  "/membership",
  "/resources",
  "/events",
  "/about",
  "/contact",
  "/login",
  "/signup",
  "/reset-password",
  "/terms",
  "/privacy",
  "/cookies",
  "/donation-policy",
  "/refunds",
  "/accessibility",
  "/does-not-exist",
];

for (const route of ROUTES) {
  test(`${route} has no WCAG 2.2 AA violations`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(route);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();

    expect(results.violations).toEqual([]);
  });
}

test("unknown route returns the not found page", async ({ page }) => {
  const response = await page.goto("/does-not-exist");

  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "We couldn't find that page" }),
  ).toBeVisible();
});
