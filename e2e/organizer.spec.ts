import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "sample-password";
const run = Date.now();
const email = (label: string) => `${label}-${run}@example.test`;
const letters = (n: number) =>
  [...n.toString(26)]
    .map((c) => String.fromCharCode(97 + parseInt(c, 26)))
    .join("");

async function logIn(page: Page, address: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(address);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

async function addName(page: Page, name: string, address: string) {
  await page.goto("/initiatives/saanich-repair-cafe");
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Email", { exact: true }).fill(address);
  await page.getByLabel(/Postal code/).fill("V8X 2P6");
  await page.getByLabel(/I agree to be contacted/).check();
  await page.getByRole("button", { name: "Add my name" }).click();
  await expect(page.getByText(/You.re in,/)).toBeVisible();
}

test("a new organizer signs up, proposes and edits an initiative", async ({
  page,
}) => {
  await page.goto("/signup?role=organizer");
  await page.getByLabel("Full name").fill("Robin Ames");
  await page.getByLabel("Email", { exact: true }).fill(email("robin"));
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.getByRole("link", { name: "Organizer area" }).click();
  await expect(page).toHaveURL(/\/organizer$/);
  await expect(page.getByText("Nothing yet")).toBeVisible();

  await page
    .getByRole("link", { name: "Propose an initiative" })
    .first()
    .click();
  await page.getByLabel("Type").selectOption({ label: "Repair Café" });
  await page.getByLabel("Initiative name").fill("Oak Bay Repair Hub");
  await page.getByLabel("City").fill("Oak Bay, BC");
  await page.getByLabel("Description").fill("Fix things together.");
  await page.getByRole("button", { name: "Submit proposal" }).click();

  await expect(page).toHaveURL(
    /\/organizer\/initiatives\/oak-bay-repair-hub\/manage$/,
  );
  await expect(
    page.getByRole("heading", { level: 1, name: "Oak Bay Repair Hub" }),
  ).toBeVisible();
  await expect(page.getByText("Under review", { exact: true })).toBeVisible();
  await expect(
    page.getByText(
      "Your proposal is now under review. SCIS replies by email within 14 days.",
    ),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Post update" })).toHaveCount(
    0,
  );

  await page.getByLabel("Initiative name").fill("Oak Bay Repair Café");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("status")).toHaveText("Saved.");
  await page.reload();
  await expect(
    page.getByRole("heading", { level: 1, name: "Oak Bay Repair Café" }),
  ).toBeVisible();

  await page.goto("/organizer");
  await expect(
    page.getByRole("link", { name: "Oak Bay Repair Café" }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Initiatives you run" })
      .getByRole("listitem")
      .filter({ hasText: "Oak Bay Repair Café" }),
  ).toContainText("Under review");
});

test("a supporter who proposes becomes an organizer", async ({ page }) => {
  await page.goto("/signup");
  await page.getByLabel("Full name").fill("Sam Ortiz");
  await page.getByLabel("Email", { exact: true }).fill(email("sam"));
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("link", { name: "Organizer area" })).toHaveCount(
    0,
  );
  expect((await page.request.get("/organizer")).status()).toBe(404);

  await page.goto("/organizer/initiatives/new");
  await page.getByLabel("Type").selectOption({ label: "Makerspace" });
  await page.getByLabel("Initiative name").fill("Gorge Makers");
  await page.getByLabel("City").fill("Victoria, BC");
  await page.getByRole("button", { name: "Submit proposal" }).click();
  await expect(page).toHaveURL(
    /\/organizer\/initiatives\/gorge-makers\/manage$/,
  );

  await page.goto("/dashboard");
  await expect(
    page.getByRole("link", { name: "Organizer area" }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Initiatives you run" })
      .getByRole("listitem")
      .filter({ hasText: "Gorge Makers" }),
  ).toContainText("Under review");
});

test("a fourth pending proposal is refused", async ({ page }) => {
  await page.goto("/signup");
  await page.getByLabel("Full name").fill("Dana Pike");
  await page.getByLabel("Email", { exact: true }).fill(email("dana"));
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  for (const name of ["Cap One", "Cap Two", "Cap Three", "Cap Four"]) {
    await page.goto("/organizer/initiatives/new");
    await page.getByLabel("Type").selectOption({ label: "Makerspace" });
    await page.getByLabel("Initiative name").fill(name);
    await page.getByLabel("City").fill("Victoria, BC");
    await page.getByRole("button", { name: "Submit proposal" }).click();
    if (name !== "Cap Four") await expect(page).toHaveURL(/\/manage$/);
  }

  await expect(page.getByRole("alert").and(page.locator(".alert"))).toHaveText(
    /3 proposals under review/,
  );
  await expect(page).toHaveURL(/\/organizer\/initiatives\/new$/);
});

test("an invalid proposal shows inline errors", async ({ page }) => {
  await logIn(page, "priya@example.com");
  await page.goto("/organizer/initiatives/new");
  await page.getByRole("button", { name: "Submit proposal" }).click();

  await expect(page.getByText("Please choose a type")).toBeVisible();
  await expect(
    page.getByText("Please give your initiative a name"),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/organizer\/initiatives\/new$/);
});

test("an organizer posts an update that supporters can read", async ({
  page,
}) => {
  const body = `Venue visit booked ${run}`;
  await logIn(page, "priya@example.com");
  await page.goto("/organizer/initiatives/saanich-repair-cafe/manage");

  await page.getByRole("button", { name: "Post update" }).click();
  await expect(page.getByText("Write an update first")).toBeVisible();

  await page.getByLabel("Update", { exact: true }).fill(body);
  await page.getByRole("button", { name: "Post update" }).click();
  await expect(page.getByRole("status")).toHaveText("Update posted.");
  await expect(page.getByRole("list").getByText(body)).toBeVisible();

  await page.goto("/initiatives/saanich-repair-cafe");
  await expect(page.getByText(body)).toBeVisible();
});

test("an organizer sees advancement status and requests advancement", async ({
  page,
  browser,
}) => {
  await logIn(page, "priya@example.com");
  await page.goto("/organizer/initiatives/saanich-repair-cafe/manage");
  const needed = page.getByText(
    /^\d+ more supporters? to ask for advancement\.$/,
  );
  await expect(needed).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Request advancement/ }),
  ).toHaveCount(0);

  const visitor = await browser.newContext({
    baseURL: test.info().project.use.baseURL,
  });
  const supporter = await visitor.newPage();
  const remaining = Number((await needed.textContent())!.match(/\d+/)![0]);
  for (let i = 0; i < remaining; i++) {
    await addName(supporter, `Ana Diaz ${letters(i)}`, email(`ana${i}`));
  }
  await visitor.close();

  const row = page
    .getByRole("region", { name: "Initiatives you run" })
    .getByRole("listitem")
    .filter({ hasText: "Saanich Repair Café" });
  await page.goto("/organizer");
  await expect(row).toContainText(
    "Ready: request advancement to Community Formation",
  );

  await page.goto("/organizer/initiatives/saanich-repair-cafe/manage");
  await page
    .getByRole("button", { name: "Request advancement to Community Formation" })
    .click();
  await expect(
    page.getByText("Advancement requested. SCIS is reviewing it."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Request advancement/ }),
  ).toHaveCount(0);

  await page.goto("/dashboard");
  await expect(row).toContainText("Advancement requested");
});

test("an organizer exports contributions as CSV", async ({ page, browser }) => {
  const donor = `Dana Wu ${letters(run)}`;
  const visitor = await browser.newContext({
    baseURL: test.info().project.use.baseURL,
  });
  const contributor = await visitor.newPage();
  await contributor.goto("/initiatives/westshore-makerspace/contribute");
  await contributor.getByLabel("$25").check();
  await contributor.getByLabel("Name", { exact: true }).fill(donor);
  await contributor.getByLabel("Email for your receipt").fill(email("dana"));
  await contributor.getByRole("button", { name: "Contribute" }).click();
  await expect(contributor).toHaveURL(/\/contribute\/confirmation/);
  await visitor.close();

  await logIn(page, "marcus@example.com");
  await page.goto("/organizer/initiatives/westshore-makerspace/manage");
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Export contributions as CSV" }).click();
  const file = await download;

  expect(file.suggestedFilename()).toBe(
    "westshore-makerspace-contributions.csv",
  );
  const csv = await readFile((await file.path())!, "utf8");
  const [header, ...rows] = csv.trimEnd().split("\r\n");
  expect(header).toBe("Date,Name,Email,Amount (CAD),Frequency");
  expect(rows).toContain(
    `${new Date().toISOString().slice(0, 10)},${donor},${email("dana")},25.00,once`,
  );
  expect(rows).toContain("2026-06-22,Community contribution,,100.00,monthly");
});

test("an organizer cannot open another organizer's initiative", async ({
  page,
}) => {
  await logIn(page, "marcus@example.com");

  const manage = await page.goto(
    "/organizer/initiatives/saanich-repair-cafe/manage",
  );
  expect(manage?.status()).toBe(404);
  await expect(page.getByText("Page not found")).toBeVisible();

  const csv = await page.request.get(
    "/organizer/initiatives/saanich-repair-cafe/contributions",
  );
  expect(csv.status()).toBe(404);

  const own = await page.goto(
    "/organizer/initiatives/westshore-makerspace/manage",
  );
  expect(own?.status()).toBe(200);
});

test("signed out visitors are sent to log in from organizer pages", async ({
  page,
}) => {
  for (const path of [
    "/organizer",
    "/organizer/initiatives/new",
    "/organizer/initiatives/saanich-repair-cafe/manage",
  ]) {
    await page.goto(path);
    expect(new URL(page.url()).pathname).toBe("/login");
    expect(new URL(page.url()).searchParams.get("next")).toBe(path);
  }

  const csv = await page.request.get(
    "/organizer/initiatives/saanich-repair-cafe/contributions",
    { maxRedirects: 0 },
  );
  expect(csv.status()).toBe(307);
  expect(csv.headers().location).toContain("/login?next=");
});

test("organizer pages have no WCAG 2.2 AA violations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await logIn(page, "marcus@example.com");
  for (const path of [
    "/organizer",
    "/organizer/initiatives/new",
    "/organizer/initiatives/westshore-makerspace/manage",
  ]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations, path).toEqual([]);
  }
});
