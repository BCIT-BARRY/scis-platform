import { expect, test } from "@playwright/test";

type Reported = Window & { violations?: string[] };

test("the initiatives page serves a CSP that allows Google Maps", async ({
  request,
}) => {
  const response = await request.get("/initiatives");
  const csp = response.headers()["content-security-policy"];

  expect(csp).toMatch(/script-src [^;]*https:\/\/maps\.googleapis\.com/);
  expect(csp).toMatch(/script-src [^;]*https:\/\/maps\.gstatic\.com/);
  expect(csp).toMatch(/style-src [^;]*https:\/\/fonts\.googleapis\.com/);
  expect(csp).toMatch(/font-src [^;]*https:\/\/fonts\.gstatic\.com/);
  expect(csp).toMatch(/img-src [^;]*https:\/\/\*\.gstatic\.com/);
  expect(csp).toMatch(/connect-src [^;]*https:\/\/\*\.googleapis\.com/);
});

test("the initiatives page reports no CSP violation", async ({ page }) => {
  await page.addInitScript(() => {
    const violations: string[] = [];
    (window as Reported).violations = violations;
    document.addEventListener("securitypolicyviolation", (event) =>
      violations.push(`${event.violatedDirective} ${event.blockedURI}`),
    );
  });
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("Content Security Policy")) {
      errors.push(message.text());
    }
  });

  await page.goto("/initiatives");
  await page.waitForLoadState("networkidle");

  expect(await page.evaluate(() => (window as Reported).violations)).toEqual(
    [],
  );
  expect(errors).toEqual([]);
});
