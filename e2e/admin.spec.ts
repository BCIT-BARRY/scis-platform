import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import {
  alert,
  emailFor,
  logIn as submitLogin,
  SAMPLE_SUPPORTER,
} from "./helpers";

const ADMIN_ROUTES = [
  "/admin",
  "/admin/initiatives",
  "/admin/users",
  "/admin/resources",
  "/admin/contributions",
  "/admin/requests",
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
    page.getByText("Repair café starter guide").first(),
  ).toBeVisible();

  await nav.getByRole("link", { name: "Contributions" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Admin contributions" }),
  ).toBeVisible();

  await nav.getByRole("link", { name: "Settings" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Admin settings" }),
  ).toBeVisible();
  await expect(
    page.getByLabel("Supporters needed in Community Formation"),
  ).toHaveValue("300");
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
  const dialog = page.getByRole("dialog", { name: `Reject ${name}` });
  await dialog.getByLabel(/reason/i).fill("Not a fit for the platform yet.");
  await dialog.getByRole("button", { name: "Confirm" }).click();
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

  await page
    .getByRole("button", {
      name: `Advance to Secure Location and Fundraise ${name}`,
    })
    .click();
  await expect(
    page.getByRole("button", { name: `Decline ${name}` }),
  ).toHaveCount(0);

  await expectAuditEntry(
    page,
    "Approved advancement to Secure Location and Fundraise",
    name,
  );
});

test("settings save the stage thresholds and write the audit log", async ({
  page,
}) => {
  await logInAsAdmin(page);
  await page.goto("/admin/settings");
  const interest = page.getByLabel("Supporters needed in Early Interest");
  const forming = page.getByLabel("Supporters needed in Community Formation");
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
  await expectAuditEntry(page, "Changed stage thresholds", "Early Interest 60");

  await page.goto("/admin/settings");
  await interest.fill("50");
  await forming.fill("300");
  await save.click();
  await expect(page.getByRole("status")).toContainText("Saved.");
});

test("suspending a user blocks sign in and restoring lets them back, both audited", async ({
  page,
}) => {
  await logInAsAdmin(page);
  await page.goto("/admin/users");
  const self = page
    .getByRole("listitem")
    .filter({ hasText: "admin@scis-platforms.com" });
  await expect(self.getByRole("button")).toHaveCount(0);

  await page.getByRole("button", { name: "Suspend Jamie Chen" }).click();
  await expect(
    page.getByRole("button", { name: "Restore Jamie Chen" }),
  ).toBeVisible();
  await expectAuditEntry(page, "Suspended user", "jamie@example.com");

  await page.context().clearCookies();
  await page.goto("/login");
  await submitLogin(page, SAMPLE_SUPPORTER);
  await expect(alert(page)).toContainText("This account is suspended.");

  await page.context().clearCookies();
  await logInAsAdmin(page);
  await page.goto("/admin/users");
  await page.getByRole("button", { name: "Restore Jamie Chen" }).click();
  await expect(
    page.getByRole("button", { name: "Suspend Jamie Chen" }),
  ).toBeVisible();
  await expectAuditEntry(page, "Restored user", "jamie@example.com");

  await page.context().clearCookies();
  await logIn(page, SAMPLE_SUPPORTER.email, SAMPLE_SUPPORTER.password);
});

test("inviting staff lists a pending invite and writes the audit log", async ({
  page,
}, testInfo) => {
  const email = emailFor(testInfo, "staff");
  await logInAsAdmin(page);
  await page.goto("/admin/users");
  const invite = page.getByRole("region", { name: "Invite staff" });
  const send = invite.getByRole("button", { name: "Send invite" });

  await invite.getByLabel("Staff email").fill("not an email");
  await send.click();
  await expect(invite.getByText("Enter a valid email address")).toBeVisible();

  await invite.getByLabel("Staff email").fill(email);
  await send.click();
  await expect(invite.getByRole("status")).toContainText(
    `Invite sent to ${email}.`,
  );
  await expect(invite.getByLabel("Staff email")).toHaveValue("");
  await expect(
    page.getByRole("listitem").filter({ hasText: email }),
  ).toContainText("Invited");
  await expectAuditEntry(page, "Invited staff", email);

  await page.goto("/admin/users");
  await invite.getByLabel("Staff email").fill(email);
  await send.click();
  await expect(invite.getByRole("status")).toContainText(
    "Already has an account. Now a Site Admin.",
  );
});

test("adding, editing and removing a resource shows on the public library", async ({
  page,
}) => {
  await logInAsAdmin(page);
  await page.goto("/admin/resources");

  const add = page.getByRole("region", { name: "Add a resource" });
  await add.getByLabel("Title").fill("E2E grant guide");
  await add.getByLabel("Type").selectOption({ label: "Guide" });
  await add.getByLabel("Topic").selectOption({ label: "Funding" });
  await add.getByLabel("Description").fill("How to write a grant.");
  await add.getByRole("button", { name: "Add resource" }).click();
  await expect(
    page.getByRole("heading", { name: "Resource added" }),
  ).toBeVisible();
  await page.goto("/resources");
  await expect(
    page.getByRole("heading", { name: "E2E grant guide" }),
  ).toBeVisible();

  await page.goto("/admin/resources");
  await page.getByText("Edit E2E grant guide").click();
  const editor = page.locator("details[open]");
  await editor.getByLabel("Title").fill("E2E grant basics");
  await editor.getByRole("button", { name: "Save resource" }).click();
  await expect(editor.getByRole("status")).toContainText("Saved.");
  await page.goto("/resources");
  await expect(
    page.getByRole("heading", { name: "E2E grant basics" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "E2E grant guide" }),
  ).toHaveCount(0);

  await page.goto("/admin/resources");
  await page.getByRole("button", { name: "Remove E2E grant basics" }).click();
  await expect(
    page.getByRole("button", { name: "Remove E2E grant basics" }),
  ).toHaveCount(0);
  await page.goto("/resources");
  await expect(
    page.getByRole("heading", { name: "E2E grant basics" }),
  ).toHaveCount(0);
  await expectAuditEntry(page, "Removed resource", "E2E grant basics");
});

test("contributions show per initiative and download as CSV", async ({
  page,
}) => {
  await logInAsAdmin(page);
  await page.goto("/admin/contributions");
  await expect(page.getByRole("heading", { name: /^Total \$/ })).toBeVisible();

  const all = page.waitForEvent("download");
  await page.getByRole("link", { name: "Export all as CSV" }).click();
  const allCsv = readFileSync((await (await all).path())!, "utf8");
  expect(allCsv).toContain("Date,Initiative,Name,Email,Amount (CAD),Frequency");
  expect(allCsv).toContain("Westshore Makerspace");
  expect(allCsv).toContain("Fernwood Tool Library");

  const one = page.waitForEvent("download");
  await page
    .getByRole("link", { name: "Export CSV Westshore Makerspace" })
    .click();
  const oneCsv = readFileSync((await (await one).path())!, "utf8");
  expect(oneCsv).toContain("Westshore Makerspace");
  expect(oneCsv).not.toContain("Fernwood Tool Library");

  // Other specs add contributions first, so the expected total comes from the export itself.
  const [header, ...rows] = oneCsv.trim().split(/\r?\n/);
  const columns = header.split(",");
  const fromEnd = columns.indexOf("Amount (CAD)") - columns.length;
  const cents = rows.reduce(
    (sum, row) => sum + Math.round(Number(row.split(",").at(fromEnd)) * 100),
    0,
  );
  const dollars = new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
  expect(rows.length).toBeGreaterThan(0);
  await expect(
    page.getByRole("listitem").filter({ hasText: "Westshore Makerspace" }),
  ).toContainText(
    `${dollars} from ${rows.length} contribution${rows.length === 1 ? "" : "s"}`,
  );
});

test("an admin features, archives and flags an initiative, each audited", async ({
  page,
}) => {
  const name = "Esquimalt Tool Share";
  const button = (label: string) =>
    page.getByRole("button", { name: `${label} ${name}`, exact: true });
  await logInAsAdmin(page);
  await page.goto("/admin/initiatives");

  await button("Feature").click();
  await expect(button("Unfeature")).toBeVisible();
  await button("Flag").click();
  await expect(button("Clear flag")).toBeVisible();
  await button("Archive").click();
  await expect(button("Restore")).toBeVisible();
  const archived = await page.goto("/initiatives/esquimalt-tool-share");
  expect(archived?.status()).toBe(404);
  await expectAuditEntry(page, "Set featured", name);
  await expectAuditEntry(page, "Set flagged", name);
  await expectAuditEntry(page, "Set archived", name);

  await page.goto("/admin/initiatives");
  await button("Restore").click();
  await expect(button("Archive")).toBeVisible();
  await button("Unfeature").click();
  await button("Clear flag").click();
  await expect(button("Flag")).toBeVisible();
});

test("the admin request log lists page requests and filters by path and status", async ({
  page,
}) => {
  await logInAsAdmin(page);
  await page.goto("/admin/users");
  await page.goto("/admin/requests");

  await expect(
    page.getByRole("heading", { level: 1, name: "Request log" }),
  ).toBeVisible();
  const visited = page.getByRole("cell", { name: "/admin/users", exact: true });
  await expect(visited.first()).toBeVisible();

  await page.getByLabel("Path starts with").fill("/login");
  await page.getByRole("button", { name: "Filter" }).click();
  await expect(page).toHaveURL(/path=%2Flogin/);
  await expect(visited).toHaveCount(0);

  await page.getByLabel("Path starts with").fill("");
  await page.getByLabel("Status").selectOption("5");
  await page.getByRole("button", { name: "Filter" }).click();
  await expect(page.getByText("No requests found")).toBeVisible();
});
