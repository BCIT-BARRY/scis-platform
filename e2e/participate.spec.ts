import { expect, test, type Page } from "@playwright/test";
import { emailFor, signUp } from "./helpers";

const main = (page: Page) => page.getByRole("main");
const supportText = (page: Page) =>
  page.locator("p.eyebrow", { hasText: /of \d+ supporters/ });

async function fillSupport(
  page: Page,
  { name, email, postal }: { name: string; email: string; postal?: string },
) {
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Email", { exact: true }).fill(email);
  if (postal) await page.getByLabel(/Postal code/).fill(postal);
}

test.describe("support an initiative", () => {
  test("a visitor adds their name and the count goes up", async ({
    page,
  }, testInfo) => {
    await page.goto("/initiatives/esquimalt-tool-share");
    await expect(supportText(page)).toHaveText(/^22 of 50 supporters$/);
    const form = page.getByRole("form", { name: "Add your name" });

    await fillSupport(page, {
      name: "Sam Harbour",
      email: emailFor(testInfo),
      postal: "v8x2p6",
    });
    await form.getByRole("checkbox").check();
    await form.getByRole("button", { name: "Add my name" }).click();

    await expect(
      page.getByRole("heading", { name: "You're in, Sam!" }),
    ).toBeVisible();
    await page.reload();
    await expect(supportText(page)).toHaveText(/^23 of 50 supporters$/);
  });

  test("asks for consent, a valid email and a postal code", async ({
    page,
  }) => {
    await page.goto("/initiatives/cook-street-library-of-things");
    await page.getByRole("button", { name: "Add my name" }).click();

    await expect(page.getByText("Please enter your name")).toBeVisible();
    await expect(page.getByText("Enter your email address")).toBeVisible();
    await expect(
      page.getByText("Enter your postal code so we know you're local"),
    ).toBeVisible();
    await expect(
      page.getByText("Please agree before continuing"),
    ).toBeVisible();
    await expect(page.getByText("You're in")).toHaveCount(0);
  });

  test("an initiative that is already open shows Get involved without a postal code", async ({
    page,
  }, testInfo) => {
    await page.goto("/initiatives/oak-bay-repair-cafe");
    const form = page.getByRole("form", { name: "Get involved" });

    await fillSupport(page, { name: "Robin Oak", email: emailFor(testInfo) });
    await form.getByRole("checkbox").check();
    await form.getByRole("button", { name: "Express interest" }).click();

    await expect(
      page.getByRole("heading", { name: "You're in, Robin!" }),
    ).toBeVisible();
  });

  test("the same email counts once however often it is submitted", async ({
    page,
  }, testInfo) => {
    const email = emailFor(testInfo);
    const path = "/initiatives/cook-street-library-of-things";
    const submit = async () => {
      await page.goto(path);
      await fillSupport(page, { name: "Sam Twice", email, postal: "V8V 1A1" });
      await page
        .getByRole("checkbox", { name: /I agree to be contacted/ })
        .check();
      await page.getByRole("button", { name: "Add my name" }).click();
      await expect(
        page.getByRole("heading", { name: "You're in, Sam!" }),
      ).toBeVisible();
      await page.goto(path);
    };

    await submit();
    await expect(supportText(page)).toHaveText(/^32 of 50 supporters$/);
    await submit();
    await expect(supportText(page)).toHaveText(/^32 of 50 supporters$/);
  });

  test("a signed in supporter has the form prefilled and sees the initiative on their dashboard", async ({
    page,
  }, testInfo) => {
    await signUp(page, { name: "Lee Marsh", email: emailFor(testInfo) });
    await page.goto("/initiatives/saanich-repair-cafe");

    await expect(page.getByLabel("Full name")).toHaveValue("Lee Marsh");
    await expect(page.getByLabel("Email", { exact: true })).toHaveValue(
      emailFor(testInfo),
    );

    await page.getByLabel(/Postal code/).fill("V8R 1A1");
    await page
      .getByRole("checkbox", { name: /I agree to be contacted/ })
      .check();
    await page.getByRole("button", { name: "Add my name" }).click();
    await expect(
      page.getByRole("heading", { name: "You're in, Lee!" }),
    ).toBeVisible();

    await page.goto("/dashboard");
    const support = page.getByRole("region", { name: "My support" });
    await expect(
      support.getByRole("link", { name: "Saanich Repair Café" }),
    ).toBeVisible();
    await expect(
      page.getByText("Initiatives backed").locator(".."),
    ).toContainText("1");
  });

  test("Browse more initiatives after support leads to the list", async ({
    page,
  }, testInfo) => {
    await page.goto("/initiatives/westshore-makerspace");
    await fillSupport(page, { name: "Dana Reed", email: emailFor(testInfo) });
    await page
      .getByRole("checkbox", { name: /I agree to be contacted/ })
      .check();
    await page.getByRole("button", { name: "Express interest" }).click();
    await page.getByRole("link", { name: "Browse more initiatives" }).click();

    await expect(page).toHaveURL(/\/initiatives$/);
  });
});

test.describe("offer help", () => {
  const KINDS = [
    ["volunteer", "Volunteer your skills", "How you'd like to help"],
    ["donate", "Donate tools or materials", "What you'd like to donate"],
    ["champion", "Become a champion", "A little about you"],
  ] as const;

  for (const [kind, title, noteLabel] of KINDS) {
    test(`sends a ${kind} offer to the organizers`, async ({
      page,
    }, testInfo) => {
      await page.goto("/initiatives/fernwood-tool-library");
      await main(page).getByRole("link", { name: title }).click();
      await expect(page).toHaveURL(new RegExp(`/help\\?kind=${kind}$`));
      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        title.split(" ").at(-1)!,
      );

      await page.getByLabel("Your name").fill("Alex Cedar");
      await page.getByLabel("Email", { exact: true }).fill(emailFor(testInfo));
      await page.getByLabel(noteLabel).fill("Happy to help on weekends");
      await page.getByRole("button", { name: "Send to organizers" }).click();

      await expect(
        page.getByRole("heading", { name: "Thanks, Alex." }),
      ).toBeVisible();
      await page.getByRole("link", { name: "Back to the initiative" }).click();
      await expect(page).toHaveURL(/\/initiatives\/fernwood-tool-library$/);
    });
  }

  test("the note is optional but the name and email are not", async ({
    page,
  }) => {
    await page.goto("/initiatives/fernwood-tool-library/help?kind=volunteer");
    await page.getByRole("button", { name: "Send to organizers" }).click();

    await expect(page.getByText("Please enter your name")).toBeVisible();
    await expect(page.getByText("Enter your email address")).toBeVisible();
    await expect(page.getByText("Keep this under 1000 characters")).toHaveCount(
      0,
    );
  });

  test("a signed in supporter sees the offer waiting on their dashboard", async ({
    page,
  }, testInfo) => {
    await signUp(page, { name: "Kit Vale", email: emailFor(testInfo) });
    await page.goto("/initiatives/westshore-makerspace/help?kind=volunteer");

    await expect(page.getByLabel("Your name")).toHaveValue("Kit Vale");
    await page
      .getByLabel("How you'd like to help")
      .fill("Saturday soldering mentor");
    await page.getByRole("button", { name: "Send to organizers" }).click();
    await expect(
      page.getByRole("heading", { name: "Thanks, Kit." }),
    ).toBeVisible();

    await page.goto("/dashboard");
    const offers = page.getByRole("region", {
      name: "Volunteer, donation, and champion offers",
    });
    await expect(offers).toContainText("Westshore Makerspace");
    await expect(offers).toContainText("Saturday soldering mentor");
    await expect(offers).toContainText("Waiting for organizers");
  });
});

test.describe("contribute", () => {
  test("says card payments are coming and records a pledge instead", async ({
    page,
  }) => {
    await page.goto("/initiatives/fernwood-tool-library/contribute");

    await expect(main(page).getByText("Coming soon")).toBeVisible();
    await expect(
      main(page).getByText("no card is charged", { exact: false }),
    ).toBeVisible();
  });

  test("a preset one time pledge ends on a receipt", async ({
    page,
  }, testInfo) => {
    await page.goto("/initiatives/fernwood-tool-library/contribute");
    await expect(page.getByRole("radio", { name: "$25" })).toBeChecked();
    await expect(page.getByRole("radio", { name: "One time" })).toBeChecked();

    await page.getByRole("radio", { name: "$50" }).check();
    await page.getByLabel("Name", { exact: true }).fill("Morgan Fir");
    await page.getByLabel("Email for your receipt").fill(emailFor(testInfo));
    await page.getByRole("button", { name: "Contribute" }).click();

    await expect(page).toHaveURL(/\/contribute\/confirmation\?ref=/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Contribution received" }),
    ).toBeVisible();
    const receipt = page.locator("dl");
    await expect(receipt).toContainText("Fernwood Tool Library");
    await expect(receipt).toContainText("$50.00");
    await expect(receipt).not.toContainText("monthly");
    await expect(receipt).toContainText(/Reference/);
    await expect(receipt).not.toContainText(emailFor(testInfo));
    await page
      .getByRole("link", { name: "Back to Fernwood Tool Library" })
      .click();
    await expect(page).toHaveURL(/\/initiatives\/fernwood-tool-library$/);
  });

  test("a custom monthly pledge shows the amount and frequency", async ({
    page,
  }, testInfo) => {
    await page.goto("/initiatives/saanich-repair-cafe/contribute");
    await page.getByLabel("Or enter another amount in dollars").fill("120");
    await page.getByRole("radio", { name: "Monthly" }).check();
    await page.getByLabel("Name", { exact: true }).fill("Casey Pine");
    await page.getByLabel("Email for your receipt").fill(emailFor(testInfo));
    await page.getByRole("button", { name: "Contribute" }).click();

    await expect(
      page.getByRole("heading", { level: 1, name: "Contribution received" }),
    ).toBeVisible();
    await expect(page.locator("dl")).toContainText("$120.00 monthly");
  });

  test("rejects an amount outside 1 to 10,000", async ({ page }, testInfo) => {
    await page.goto("/initiatives/saanich-repair-cafe/contribute");
    await page.getByLabel("Or enter another amount in dollars").fill("10001");
    await page.getByLabel("Name", { exact: true }).fill("Casey Pine");
    await page.getByLabel("Email for your receipt").fill(emailFor(testInfo));
    await page.getByRole("button", { name: "Contribute" }).click();

    await expect(
      page.getByText("Enter a whole dollar amount from 1 to 10,000"),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/contribute$/);
  });

  test("requires a name and an email", async ({ page }) => {
    await page.goto("/initiatives/saanich-repair-cafe/contribute");
    await page.getByRole("button", { name: "Contribute" }).click();

    await expect(page.getByText("Please enter your name")).toBeVisible();
    await expect(page.getByText("Enter your email address")).toBeVisible();
  });

  test("shows the cancelled notice after a cancelled payment", async ({
    page,
  }) => {
    await page.goto(
      "/initiatives/fernwood-tool-library/contribute?cancelled=1",
    );

    await expect(
      page.getByText("Payment was cancelled. Nothing was charged."),
    ).toBeVisible();
  });

  test("a signed in supporter finds the receipt on their dashboard", async ({
    page,
  }, testInfo) => {
    await signUp(page, { name: "Jo Maple", email: emailFor(testInfo) });
    await page.goto("/initiatives/westshore-makerspace/contribute");
    await expect(page.getByLabel("Name", { exact: true })).toHaveValue(
      "Jo Maple",
    );
    await page.getByRole("radio", { name: "$10", exact: true }).check();
    await page.getByRole("button", { name: "Contribute" }).click();
    await expect(page).toHaveURL(/\/contribute\/confirmation\?ref=/);

    await page.goto("/dashboard");
    const money = page.getByRole("region", {
      name: "Contributions and receipts",
    });
    await expect(money).toContainText("Westshore Makerspace");
    await expect(money).toContainText("$10.00");
    await money.getByRole("link", { name: "Receipt" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Contribution received" }),
    ).toBeVisible();
  });

  test("the Stripe webhook refuses a request when payments are not connected", async ({
    request,
  }) => {
    const response = await request.post("/api/stripe/webhook", { data: "{}" });

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ error: "Webhook not configured" });
  });
});

test.describe("contact", () => {
  test("sends a message and confirms it", async ({ page }, testInfo) => {
    await page.goto("/contact");
    const form = main(page).locator("form");
    await form.getByLabel("Your name").fill("Taylor Brook");
    await form.getByLabel("Email", { exact: true }).fill(emailFor(testInfo));
    await form.getByLabel("Your message").fill("Can we host a repair night?");
    await form.getByRole("button", { name: "Send message" }).click();

    await expect(
      page.getByRole("heading", { name: "Message sent" }),
    ).toBeVisible();
    await page
      .getByRole("link", { name: "Browse initiatives" })
      .first()
      .click();
    await expect(page).toHaveURL(/\/initiatives$/);
  });

  test("asks for a name, an email and a message", async ({ page }) => {
    await page.goto("/contact");
    await main(page).getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText("Please enter your name")).toBeVisible();
    await expect(page.getByText("Enter your email address")).toBeVisible();
    await expect(page.getByText("Please write a message")).toBeVisible();
  });

  test("a signed in supporter has their name and email prefilled", async ({
    page,
  }, testInfo) => {
    await signUp(page, { name: "Ren Dale", email: emailFor(testInfo) });
    await page.goto("/contact");

    await expect(page.getByLabel("Your name")).toHaveValue("Ren Dale");
    await expect(page.getByLabel("Email", { exact: true })).toHaveValue(
      emailFor(testInfo),
    );
  });
});

test.describe("save for later", () => {
  test("saves and unsaves an initiative and lists it on the dashboard", async ({
    page,
  }, testInfo) => {
    await signUp(page, { name: "Sky Lane", email: emailFor(testInfo) });
    await page.goto("/initiatives/cowichan-makerspace");

    await page.getByRole("button", { name: "Save for later" }).click();
    await expect(
      page.getByRole("button", { name: "Saved to your dashboard" }),
    ).toBeVisible();

    await page.goto("/dashboard");
    const saved = page.getByRole("region", { name: "Saved initiatives" });
    await expect(saved).toContainText("Cowichan Makerspace");

    await page.goto("/initiatives/cowichan-makerspace");
    await page.getByRole("button", { name: "Saved to your dashboard" }).click();
    await expect(
      page.getByRole("button", { name: "Save for later" }),
    ).toBeVisible();
    await page.goto("/dashboard");
    await expect(saved).not.toContainText("Cowichan Makerspace");
  });
});

test.describe("profile", () => {
  test("updates the name and postal code and keeps them after a reload", async ({
    page,
  }, testInfo) => {
    await signUp(page, { name: "Old Name", email: emailFor(testInfo) });
    await page.goto("/profile");

    await page.getByLabel("Full name").fill("New Name");
    await page.getByLabel(/Postal code/).fill("v8x2p6");
    await page
      .getByRole("checkbox", { name: /Email me when initiatives I support/ })
      .uncheck();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Saved." }),
    ).toBeVisible();

    await page.reload();
    await expect(page.getByLabel("Full name")).toHaveValue("New Name");
    await expect(page.getByLabel(/Postal code/)).toHaveValue("V8X 2P6");
    await expect(
      page.getByRole("checkbox", {
        name: /Email me when initiatives I support/,
      }),
    ).not.toBeChecked();
    await expect(
      page
        .getByRole("banner")
        .getByRole("button", { name: "Log out New Name" }),
    ).toBeVisible();
    await page.goto("/dashboard");
    await expect(
      page.getByRole("heading", { level: 1, name: "Welcome back, New" }),
    ).toBeVisible();
  });

  test("shows the email and role and rejects a blank name", async ({
    page,
  }, testInfo) => {
    await signUp(page, { name: "Pat Shore", email: emailFor(testInfo) });
    await page.goto("/profile");

    await expect(main(page)).toContainText(
      `${emailFor(testInfo)} · Project Supporter`,
    );
    await page.getByLabel("Full name").fill("");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Please enter your name")).toBeVisible();
  });

  test("rejects an invalid postal code", async ({ page }, testInfo) => {
    await signUp(page, { name: "Pat Shore", email: emailFor(testInfo) });
    await page.goto("/profile");
    await page.getByLabel(/Postal code/).fill("99999");
    await page.getByRole("button", { name: "Save changes" }).click();

    await expect(
      page.getByText("Enter a valid Canadian postal code"),
    ).toBeVisible();
  });
});

test.describe("dashboard", () => {
  test("a new account sees empty states and links to browse and the profile", async ({
    page,
  }, testInfo) => {
    await signUp(page, { name: "Fresh Start", email: emailFor(testInfo) });

    await expect(page.getByText("Nothing yet")).toBeVisible();
    await expect(page.getByText("You're all caught up.")).toBeVisible();
    await expect(page.getByText("No contributions yet.")).toBeVisible();
    await main(page)
      .getByRole("link", { name: "Profile and settings" })
      .click();
    await expect(page).toHaveURL(/\/profile$/);
  });

  test("the sample supporter sees their seeded activity", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email", { exact: true }).fill("jamie@example.com");
    await page.getByLabel("Password", { exact: true }).fill("sample-password");
    await page.getByRole("button", { name: "Log in" }).click();

    await expect(
      page.getByRole("region", { name: "My support" }),
    ).toContainText("Fernwood Tool Library");
    await expect(
      page.getByRole("region", { name: "Contributions and receipts" }),
    ).toContainText("$25.00");
    await expect(
      page.getByRole("region", { name: "Notifications" }),
    ).toContainText("Fernwood Tool Library posted an update.");
  });
});
