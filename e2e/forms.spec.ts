import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("sign up validates inline, blocks spaces and reveals the password", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/signup");
  const email = page.getByLabel("Email", { exact: true });

  await email.click();
  await page.keyboard.type("ja mie@example .com");
  await expect(email).toHaveValue("jamie@example.com");

  await page.getByLabel("Full name").fill("Jamie Lee");
  await email.fill("nope");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Enter a valid email address")).toBeVisible();
  await expect(email).toBeFocused();
  await expect(email).toHaveAttribute("aria-invalid", "true");

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);

  const password = page.getByLabel("Password", { exact: true });
  await password.fill("hunter22pass");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await expect(password).toBeFocused();

  const postal = page.getByLabel(/Postal code/);
  await postal.pressSequentially("v8x2p6");
  await expect(postal).toHaveValue("V8X 2P6");
});

test("a contact post with the hidden honeypot filled is rejected", async ({
  page,
}) => {
  await page.goto("/contact");
  await page.getByLabel("Your name").fill("Spam Bot");
  await page.getByLabel("Email", { exact: true }).fill("bot@example.test");
  await page.getByLabel("Your message").fill("Buy things now.");
  await page.locator('input[name="website"]').evaluate((input) => {
    (input as HTMLInputElement).value = "https://spam.example";
  });
  await page.getByRole("button", { name: "Send message" }).click();

  await expect(page.getByRole("alert").and(page.locator(".alert"))).toHaveText(
    "Something went wrong. Please wait a moment and try again.",
  );
  await expect(page.getByText("Message sent")).toHaveCount(0);
});

test("contact page links the address to Google Maps in a new tab", async ({
  page,
}) => {
  await page.goto("/contact");
  const address = page
    .getByRole("main")
    .getByRole("link", { name: /Merritt Street/ });

  await expect(address).toHaveAttribute("target", "_blank");
  await expect(address).toHaveAttribute("rel", "noopener noreferrer");
  await expect(address).toHaveAttribute(
    "href",
    /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/,
  );
  await expect(
    page.getByRole("main").getByRole("link", { name: "(778) 828-7033" }),
  ).toHaveAttribute("href", "tel:+17788287033");
});
