import { expect, test, type Page } from "@playwright/test";

const ADMIN_ROUTES = [
  "/admin",
  "/admin/initiatives",
  "/admin/users",
  "/admin/resources",
  "/admin/settings",
];

async function logIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

const logInAsAdmin = (page: Page) =>
  logIn(page, "admin@scis-platforms.com", "sample-password");

async function expectNotFound(page: Page, route: string) {
  const response = await page.goto(route);
  expect(response?.status(), route).toBe(404);
  await expect(
    page.getByRole("heading", { level: 1, name: /find that page/ }),
  ).toBeVisible();
}

async function expectAuditEntry(page: Page, action: string, target: string) {
  await page.goto("/admin");
  const log = page.getByRole("region", { name: "Audit log" });
  await expect(
    log.getByRole("listitem").filter({ hasText: action }).filter({
      hasText: target,
    }),
  ).toBeVisible();
}

test("a signed out visitor gets a 404 on every admin route", async ({
  page,
}) => {
  for (const route of ADMIN_ROUTES) await expectNotFound(page, route);
});

test("a supporter gets a 404 on every admin route", async ({ page }) => {
  await logIn(page, "jamie@example.com", "sample-password");
  for (const route of ADMIN_ROUTES) await expectNotFound(page, route);
});

test("an organizer gets a 404 on every admin route", async ({ page }) => {
  await logIn(page, "priya@example.com", "sample-password");
  for (const route of ADMIN_ROUTES) await expectNotFound(page, route);
});

test("an ADMIN_EMAILS address that signed up without confirming gets a 404", async ({
  page,
}) => {
  await page.goto("/signup");
  await page.getByLabel("Full name").fill("Avery Admin");
  await page.getByLabel("Email", { exact: true }).fill("e2e-admin@example.com");
  await page.getByLabel("Password", { exact: true }).fill("e2e-password-1");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  for (const route of ADMIN_ROUTES) await expectNotFound(page, route);
});

test("the admin sees overview, initiatives, users, resources and settings", async ({
  page,
}) => {
  await logInAsAdmin(page);
  await page.goto("/admin");
  const nav = page.getByRole("navigation", { name: "Admin" });

  await expect(
    page.getByRole("heading", { level: 1, name: "Admin overview" }),
  ).toBeVisible();
  await expect(page.getByText("Proposals to review").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Audit log" })).toBeVisible();

  await nav.getByRole("link", { name: "Initiatives" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Initiative review" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /^Approve / }).first(),
  ).toBeVisible();

  await nav.getByRole("link", { name: "Users" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Admin users" }),
  ).toBeVisible();
  const jamie = page.getByRole("listitem").filter({ hasText: "Jamie Chen" });
  await expect(jamie).toContainText("jamie@example.com");
  await expect(jamie).toContainText("Project Supporter");

  await nav.getByRole("link", { name: "Resources" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Admin resources" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Repair café starter guide" }),
  ).toBeVisible();

  await nav.getByRole("link", { name: "Settings" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Admin settings" }),
  ).toBeVisible();
  await expect(page.getByLabel("Supporters needed in Forming")).toHaveValue(
    "300",
  );
});

test("approving a proposal publishes it and writes the audit log", async ({
  page,
}) => {
  const name = "James Bay Library of Things";
  await logInAsAdmin(page);
  await page.goto("/admin/initiatives");

  await page.getByRole("button", { name: `Approve ${name}` }).click();
  await expect(
    page.getByRole("button", { name: `Approve ${name}` }),
  ).toHaveCount(0);

  await expectAuditEntry(page, "Approved proposal", name);
  const response = await page.goto("/initiatives/james-bay-library-of-things");
  expect(response?.status()).toBe(200);
});

test("rejecting a proposal keeps it unpublished and writes the audit log", async ({
  page,
}) => {
  const name = "Gordon Head Tool Share";
  await logInAsAdmin(page);
  await page.goto("/admin/initiatives");

  await page.getByRole("button", { name: `Reject ${name}` }).click();
  await expect(
    page.getByRole("button", { name: `Reject ${name}` }),
  ).toHaveCount(0);

  await expectAuditEntry(page, "Rejected proposal", name);
  const response = await page.goto("/initiatives/gordon-head-tool-share");
  expect(response?.status()).toBe(404);
});

test("advancing an initiative moves its stage and writes the audit log", async ({
  page,
}) => {
  const name = "Sidney Repair Collective";
  await logInAsAdmin(page);
  await page.goto("/admin/initiatives");

  await page.getByRole("button", { name: `Advance to Active ${name}` }).click();
  await expect(
    page.getByRole("button", { name: `Decline ${name}` }),
  ).toHaveCount(0);

  await expectAuditEntry(page, "Approved advancement to Active", name);
});

test("settings save the stage thresholds and write the audit log", async ({
  page,
}) => {
  await logInAsAdmin(page);
  await page.goto("/admin/settings");
  const interest = page.getByLabel("Supporters needed in Early interest");
  const forming = page.getByLabel("Supporters needed in Forming");
  const save = page.getByRole("button", { name: "Save thresholds" });

  await interest.fill("0");
  await save.click();
  await expect(
    page.getByText("Enter a whole number from 1 to 999999"),
  ).toBeVisible();

  await interest.fill("60");
  await forming.fill("310");
  await save.click();
  await expect(page.getByRole("status")).toContainText("Saved.");
  await page.reload();
  await expect(forming).toHaveValue("310");
  await expectAuditEntry(page, "Changed stage thresholds", "Early interest 60");

  await page.goto("/admin/settings");
  await interest.fill("50");
  await forming.fill("300");
  await save.click();
  await expect(page.getByRole("status")).toContainText("Saved.");
});
