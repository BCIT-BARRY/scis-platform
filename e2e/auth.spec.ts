import { expect, test } from "@playwright/test";
import {
  PASSWORD,
  alert,
  SAMPLE_SUPPORTER,
  emailFor,
  logIn,
  signUp,
} from "./helpers";

const header = (page: import("@playwright/test").Page) =>
  page.getByRole("banner");

test.describe("sign up", () => {
  test("creates a supporter account and lands on the dashboard", async ({
    page,
  }, testInfo) => {
    await signUp(page, {
      name: "Pat Rivers",
      email: emailFor(testInfo),
    });

    await expect(
      page.getByRole("heading", { level: 1, name: "Welcome back, Pat" }),
    ).toBeVisible();
    await expect(
      header(page).getByRole("button", { name: "Log out Pat Rivers" }),
    ).toBeVisible();
    await expect(
      header(page).getByRole("link", { name: "Dashboard" }),
    ).toBeVisible();
  });

  test("the longest allowed name stays inside the dashboard at every width", async ({
    page,
  }, testInfo) => {
    const alphabet = "abcdefghijklmnopqrstuvwxyzabcdefgh";
    await signUp(page, {
      name: `W${alphabet.slice(0, 29)} X${alphabet.slice(1, 29)}`,
      email: emailFor(testInfo),
    });
    const heading = page.getByRole("heading", { level: 1 });

    for (const width of [375, 810, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await expect(heading).toBeVisible();
      const overflow = await page.evaluate(() => {
        const h1 = document.querySelector("h1")!;
        const root = document.documentElement;
        return {
          page: root.scrollWidth - root.clientWidth,
          heading: h1.scrollWidth - h1.clientWidth,
        };
      });
      expect(overflow).toEqual({ page: 0, heading: 0 });
    }
  });

  test("rejects an email that is already registered", async ({ page }) => {
    await page.goto("/signup");
    await page.getByLabel("Full name").fill("Jamie Again");
    await page
      .getByLabel("Email", { exact: true })
      .fill(SAMPLE_SUPPORTER.email);
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(alert(page)).toHaveText(
      "An account with that email already exists. Log in instead.",
    );
    await expect(
      page.getByText("This email is already registered"),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/signup$/);
  });

  test("rejects a short password and clears it from the form", async ({
    page,
  }, testInfo) => {
    await page.goto("/signup");
    await page.getByLabel("Full name").fill("Short Pass");
    await page.getByLabel("Email", { exact: true }).fill(emailFor(testInfo));
    const password = page.getByLabel("Password", { exact: true });
    await password.fill("short");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page).toHaveURL(/\/signup$/);
    await expect(password).toHaveAttribute("aria-invalid", "true");
    await expect(
      page.getByRole("list", { name: "Password requirements" }),
    ).toContainText("At least 8 characters");
  });

  test("rejects an invalid postal code", async ({ page }, testInfo) => {
    await page.goto("/signup");
    await page.getByLabel("Full name").fill("Post Code");
    await page.getByLabel("Email", { exact: true }).fill(emailFor(testInfo));
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByLabel(/Postal code/).fill("12345");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(
      page.getByText("Enter a valid Canadian postal code"),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/signup$/);
  });

  test("rejects a junk name inline and does not submit it", async ({
    page,
  }, testInfo) => {
    await page.goto("/signup");
    const name = page.getByLabel("Full name");
    await name.fill("a".repeat(44));
    await name.blur();

    await expect(
      page.getByText("Check your name for repeated letters").first(),
    ).toBeVisible();
    await expect(name).toHaveAttribute("aria-invalid", "true");

    await page.getByLabel("Email", { exact: true }).fill(emailFor(testInfo));
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/signup$/);
  });

  test("preselects the organizer role from the query string", async ({
    page,
  }) => {
    await page.goto("/signup?role=organizer");

    await expect(
      page.getByRole("radio", { name: "Propose or run an initiative" }),
    ).toBeChecked();
    await expect(
      page.getByRole("radio", { name: "Support initiatives" }),
    ).not.toBeChecked();
  });

  test("defaults to the supporter role", async ({ page }) => {
    await page.goto("/signup");

    await expect(
      page.getByRole("radio", { name: "Support initiatives" }),
    ).toBeChecked();
  });

  test("links to the terms, the privacy policy and log in", async ({
    page,
  }) => {
    await page.goto("/signup");
    const main = page.getByRole("main");

    await expect(
      main.getByRole("link", { name: "terms of service" }),
    ).toHaveAttribute("href", "/terms");
    await expect(
      main.getByRole("link", { name: "privacy policy" }),
    ).toHaveAttribute("href", "/privacy");
    await main.getByRole("link", { name: "Log in" }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
});

test.describe("log in", () => {
  test("signs in the sample supporter and shows their dashboard", async ({
    page,
  }) => {
    await page.goto("/login");
    await logIn(page, SAMPLE_SUPPORTER);

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Welcome back, Jamie" }),
    ).toBeVisible();
  });

  test("shows an error for a wrong password", async ({ page }) => {
    await page.goto("/login");
    await logIn(page, {
      email: SAMPLE_SUPPORTER.email,
      password: "not-the-password",
    });

    await expect(alert(page)).toHaveText(
      "That email and password do not match.",
    );
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByLabel("Password", { exact: true })).toHaveValue("");
  });

  test("shows the same error for an unknown email", async ({
    page,
  }, testInfo) => {
    await page.goto("/login");
    await logIn(page, {
      email: emailFor(testInfo, "nobody"),
      password: PASSWORD,
    });

    await expect(alert(page)).toHaveText(
      "That email and password do not match.",
    );
  });

  test("validates an empty form inline", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: "Log in" }).click();

    await expect(page.getByText("Enter your email address")).toBeVisible();
    await expect(page.getByText("Enter your password")).toBeVisible();
  });

  test("returns to the page that asked for a log in", async ({ page }) => {
    await page.goto("/profile");
    await expect(page).toHaveURL(/\/login\?next=%2Fprofile$/);

    await logIn(page, SAMPLE_SUPPORTER);

    await expect(page).toHaveURL(/\/profile$/);
    await expect(
      page.getByRole("heading", { level: 1, name: /Profile and settings/ }),
    ).toBeVisible();
  });

  test("ignores an off site next address", async ({ page }) => {
    await page.goto("/login?next=//example.net/phish");
    await logIn(page, SAMPLE_SUPPORTER);

    await expect(page).toHaveURL(/localhost:\d+\/dashboard$/);
  });

  test("a signed in visitor to log in or sign up is sent to the dashboard", async ({
    page,
  }) => {
    await page.goto("/login");
    await logIn(page, SAMPLE_SUPPORTER);
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.goto("/login");
    await expect(page).toHaveURL(/\/dashboard$/);
    await page.goto("/signup");
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("links to sign up and to password reset", async ({ page }) => {
    await page.goto("/login");
    const main = page.getByRole("main");

    await main.getByRole("link", { name: "Forgot your password?" }).click();
    await expect(page).toHaveURL(/\/reset-password$/);

    await page.goBack();
    await main.getByRole("link", { name: "Create an account" }).click();
    await expect(page).toHaveURL(/\/signup$/);
  });

  test("the header Log in link opens the log in page", async ({ page }) => {
    await page.goto("/");
    await header(page).getByRole("link", { name: "Log in" }).click();

    await expect(page).toHaveURL(/\/login$/);
  });

  test("the header Get started link opens the sign up page", async ({
    page,
  }) => {
    await page.goto("/");
    await header(page).getByRole("link", { name: "Get started" }).click();

    await expect(page).toHaveURL(/\/signup$/);
  });
});

test.describe("log out", () => {
  test("ends the session and protects the dashboard again", async ({
    page,
  }) => {
    await page.goto("/login");
    await logIn(page, SAMPLE_SUPPORTER);
    await expect(page).toHaveURL(/\/dashboard$/);

    await header(page)
      .getByRole("button", { name: /^Log out/ })
      .click();

    await expect(page).toHaveURL(/localhost:\d+\/$/);
    await expect(
      header(page).getByRole("link", { name: "Log in" }),
    ).toBeVisible();
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard$/);
  });
});

test.describe("protected pages", () => {
  for (const path of ["/dashboard", "/profile", "/reset-password/update"]) {
    test(`${path} sends a signed out visitor to log in`, async ({ page }) => {
      await page.goto(path);

      await expect(page).toHaveURL(`/login?next=${encodeURIComponent(path)}`);
    });
  }

  test("a tampered session cookie is not a session", async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([
      {
        name: "scis_session",
        value: "jamie.9999999999.forged",
        url: baseURL!,
      },
    ]);
    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard$/);
  });
});

test.describe("password reset", () => {
  test("request shows the same reply for any address", async ({
    page,
  }, testInfo) => {
    await page.goto("/reset-password");
    await page
      .getByLabel("Email", { exact: true })
      .fill(emailFor(testInfo, "ghost"));
    await page.getByRole("button", { name: "Send reset link" }).click();

    await expect(
      page.getByRole("heading", { name: "Check your inbox" }),
    ).toBeVisible();
    await expect(page.getByRole("main")).toContainText(
      `If an account exists for ${emailFor(testInfo, "ghost")}, a reset link is on its way.`,
    );
    await expect(
      page.getByRole("link", { name: "Back to log in" }),
    ).toHaveAttribute("href", "/login");
  });

  test("request validates the email inline", async ({ page }) => {
    await page.goto("/reset-password");
    await page.getByLabel("Email", { exact: true }).fill("nope");
    await page.getByRole("button", { name: "Send reset link" }).click();

    await expect(page.getByText("Enter a valid email address")).toBeVisible();
  });

  test("try again and use a different email reopen the form", async ({
    page,
  }) => {
    await page.goto("/reset-password");
    const email = page.getByLabel("Email", { exact: true });
    await email.fill("again@example.com");
    await page.getByRole("button", { name: "Send reset link" }).click();

    await page.getByRole("button", { name: "try again" }).click();
    await expect(email).toHaveValue("again@example.com");

    await page.getByRole("button", { name: "Send reset link" }).click();
    await page.getByRole("button", { name: "Use a different email" }).click();
    await expect(email).toHaveValue("");
    await expect(email).toBeFocused();
  });

  test("a signed in user chooses a new password and logs in with it", async ({
    page,
  }, testInfo) => {
    const email = emailFor(testInfo);
    const next = "a-brand-new-password";
    await signUp(page, { name: "Reset Rae", email });

    await page.goto("/reset-password/update");
    await page.getByLabel("New password", { exact: true }).fill(next);
    await page
      .getByLabel("Confirm new password")
      .fill("something-else-entirely");
    await page.getByRole("button", { name: "Save new password" }).click();
    await expect(page.getByText("Passwords do not match")).toBeVisible();

    await page.getByLabel("Confirm new password").fill(next);
    await expect(page.getByText("Passwords match")).toBeVisible();
    await page.getByRole("button", { name: "Save new password" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    await page
      .getByRole("banner")
      .getByRole("button", { name: /^Log out/ })
      .click();
    await expect(page).toHaveURL(/localhost:\d+\/$/);
    await page.goto("/login");
    await logIn(page, { email, password: PASSWORD });
    await expect(alert(page)).toHaveText(
      "That email and password do not match.",
    );

    await logIn(page, { email, password: next });
    await expect(page).toHaveURL(/\/dashboard$/);
  });
});

test.describe("email links", () => {
  test("a confirm link that cannot be verified sends the visitor to log in with a notice", async ({
    page,
  }) => {
    await page.goto(
      "/auth/confirm?token_hash=abc123&type=email&next=%2Fprofile",
    );
    await expect(
      page.getByRole("heading", { level: 1, name: "One more step" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page).toHaveURL(/\/login\?error=link&next=%2Fprofile$/);
    await expect(alert(page)).toContainText(
      "That link has expired or was already used.",
    );
  });

  test("a recovery link says it continues to the password reset", async ({
    page,
  }) => {
    await page.goto(
      "/auth/confirm?token_hash=abc123&type=recovery&next=%2Freset-password%2Fupdate",
    );

    await expect(
      page.getByRole("heading", { level: 1, name: "Reset your password" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Continue to reset password" }),
    ).toBeVisible();
  });

  test("the auth callback without a code sends the visitor to log in with a notice", async ({
    page,
  }) => {
    await page.goto("/auth/callback");

    await expect(page).toHaveURL(/\/login\?error=link$/);
    await expect(alert(page)).toContainText(
      "That link has expired or was already used.",
    );
  });
});
