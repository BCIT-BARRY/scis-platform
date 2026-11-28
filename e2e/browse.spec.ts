import { expect, test } from "@playwright/test";

const main = (page: import("@playwright/test").Page) => page.getByRole("main");

test.describe("initiative list", () => {
  test("lists every published sample initiative", async ({ page }) => {
    await page.goto("/initiatives");

    await expect(
      page.getByRole("heading", { level: 2, name: "8 initiatives" }),
    ).toBeVisible();
    await expect(
      main(page)
        .getByRole("link", { name: /Fernwood Tool Library/ })
        .first(),
    ).toBeVisible();
  });

  test("a short list shows no pager and an out of range page falls back", async ({
    page,
  }) => {
    await page.goto("/initiatives?page=9");

    await expect(
      page.getByRole("heading", { level: 2, name: "8 initiatives" }),
    ).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Pagination" }),
    ).toHaveCount(0);
  });

  test("search narrows the list by name", async ({ page }) => {
    await page.goto("/initiatives");
    await page
      .getByRole("searchbox", { name: "Search initiatives" })
      .fill("fernwood");
    await page.getByRole("button", { name: "Search" }).click();

    await expect(page).toHaveURL(/\/initiatives\?q=fernwood$/);
    await expect(
      page.getByRole("heading", { level: 2, name: "1 initiative match" }),
    ).toBeVisible();
    await expect(
      main(page).getByRole("heading", {
        level: 3,
        name: "Fernwood Tool Library",
      }),
    ).toBeVisible();
  });

  test("search by place finds initiatives in that city", async ({ page }) => {
    await page.goto("/initiatives?q=oak%20bay");

    await expect(
      main(page).getByRole("heading", {
        level: 3,
        name: "Oak Bay Repair Café",
      }),
    ).toBeVisible();
  });

  test("a search with no results shows the empty state and clears", async ({
    page,
  }) => {
    await page.goto("/initiatives");
    await page
      .getByRole("searchbox", { name: "Search initiatives" })
      .fill("zzzz nothing");
    await page.getByRole("button", { name: "Search" }).click();

    await expect(
      page.getByText("No initiatives match those filters yet."),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "0 initiatives match" }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Clear filters" }).click();
    await expect(page).toHaveURL(/\/initiatives$/);
    await expect(
      page.getByRole("heading", { level: 2, name: "8 initiatives" }),
    ).toBeVisible();
  });

  test("the type filter keeps only that type", async ({ page }) => {
    await page.goto("/initiatives");
    await page
      .getByRole("navigation", { name: "Type" })
      .getByRole("link", { name: "Makerspace" })
      .click();

    await expect(page).toHaveURL(/\/initiatives\?type=maker$/);
    await expect(
      page.getByRole("heading", { level: 2, name: "2 initiatives match" }),
    ).toBeVisible();
    await expect(
      page
        .getByRole("navigation", { name: "Type" })
        .getByRole("link", { name: "Makerspace" }),
    ).toHaveAttribute("aria-current", "true");
  });

  test("the stage filter keeps only that stage", async ({ page }) => {
    await page.goto("/initiatives");
    await page
      .getByRole("navigation", { name: "Stage" })
      .getByRole("link", { name: "Secure Location and Fundraise" })
      .click();

    await expect(page).toHaveURL(/\/initiatives\?stage=active$/);
    await expect(
      page.getByRole("heading", { level: 2, name: "2 initiatives match" }),
    ).toBeVisible();
  });

  test("search, type and stage filters combine", async ({ page }) => {
    await page.goto("/initiatives?type=repair&stage=interest");

    await expect(
      page.getByRole("heading", { level: 2, name: "1 initiative match" }),
    ).toBeVisible();
    await expect(
      main(page).getByRole("heading", {
        level: 3,
        name: "Saanich Repair Café",
      }),
    ).toBeVisible();
  });

  test("a map pin opens its initiative", async ({ page }) => {
    await page.goto("/initiatives");
    await page
      .getByRole("group", { name: /Map of initiatives/ })
      .getByRole("link", { name: "Westshore Makerspace, Langford" })
      .click();

    await expect(page).toHaveURL(/\/initiatives\/westshore-makerspace$/);
  });

  test("a card opens its initiative", async ({ page }) => {
    await page.goto("/initiatives");
    await main(page)
      .getByRole("heading", { level: 3, name: "Cowichan Makerspace" })
      .click();

    await expect(page).toHaveURL(/\/initiatives\/cowichan-makerspace$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Cowichan Makerspace" }),
    ).toBeVisible();
  });

  test("Start an initiative leads to the start page", async ({ page }) => {
    await page.goto("/initiatives");
    await main(page)
      .getByRole("link", { name: "Start an initiative" })
      .first()
      .click();

    await expect(page).toHaveURL(/\/start$/);
  });
});

test.describe("initiative page", () => {
  test("shows the sample initiative with its stage, needs and updates", async ({
    page,
  }) => {
    await page.goto("/initiatives/fernwood-tool-library");

    await expect(page).toHaveTitle(/Fernwood Tool Library/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Fernwood Tool Library" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "What it needs now" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "Updates" }),
    ).toBeVisible();
    await expect(
      page.getByText("We're running storefront tours this weekend"),
    ).toBeVisible();
    await expect(
      page
        .getByRole("navigation", { name: "Breadcrumb" })
        .getByRole("link", { name: "Initiatives" }),
    ).toHaveAttribute("href", "/initiatives");
  });

  test("an initiative with no updates says so", async ({ page }) => {
    await page.goto("/initiatives/cowichan-makerspace");

    await expect(page.getByText("No updates yet.")).toBeVisible();
  });

  test("lists related initiatives of the same type", async ({ page }) => {
    await page.goto("/initiatives/westshore-makerspace");

    await expect(
      page.getByRole("heading", {
        level: 2,
        name: /More makerspace initiatives/,
      }),
    ).toBeVisible();
    await expect(
      main(page).getByRole("link", { name: /Cowichan Makerspace/ }),
    ).toBeVisible();
  });

  test("keeps the support actions together in the side card", async ({
    page,
  }) => {
    await page.goto("/initiatives/fernwood-tool-library");
    const side = page.getByRole("complementary", {
      name: "Support this initiative",
    });

    await expect(
      side.getByRole("link", { name: "Contribute funds" }),
    ).toBeVisible();
    await expect(
      side.getByRole("heading", { name: "Add your name" }),
    ).toBeVisible();
    await expect(
      side.getByRole("heading", { name: "Other ways to help" }),
    ).toBeVisible();
  });

  test("hovering a stage shows its description until the pointer leaves", async ({
    page,
  }) => {
    await page.goto("/initiatives/esquimalt-tool-share");
    const note = page.locator("#stage-note");

    await expect(note).toContainText("Early Interest:");
    await page.getByRole("button", { name: /Active and Operating/ }).hover();
    await expect(note).toContainText("Active and Operating:");
    await expect(note).toContainText("Open for volunteering, donations");

    await page.getByRole("heading", { level: 1 }).hover();
    await expect(note).toContainText("Early Interest:");
  });

  test("focusing a stage with the keyboard shows its description", async ({
    page,
  }) => {
    await page.goto("/initiatives/esquimalt-tool-share");

    await page.getByRole("button", { name: /Community Formation/ }).focus();

    await expect(page.locator("#stage-note")).toContainText(
      "Memberships, local champions",
    );
  });

  test("offers three other ways to help", async ({ page }) => {
    await page.goto("/initiatives/fernwood-tool-library");
    const ways = page
      .getByRole("heading", { name: "Other ways to help" })
      .locator("..");

    await expect(
      ways.getByRole("link", { name: "Volunteer your skills" }),
    ).toHaveAttribute(
      "href",
      "/initiatives/fernwood-tool-library/help?kind=volunteer",
    );
    await expect(
      ways.getByRole("link", { name: "Donate tools or materials" }),
    ).toHaveAttribute(
      "href",
      "/initiatives/fernwood-tool-library/help?kind=donate",
    );
    await expect(
      ways.getByRole("link", { name: "Become a champion" }),
    ).toHaveAttribute(
      "href",
      "/initiatives/fernwood-tool-library/help?kind=champion",
    );
  });

  test("Contribute funds opens the contribution form", async ({ page }) => {
    await page.goto("/initiatives/fernwood-tool-library");
    await main(page).getByRole("link", { name: "Contribute funds" }).click();

    await expect(page).toHaveURL(
      /\/initiatives\/fernwood-tool-library\/contribute$/,
    );
  });

  test("Copy link to share reports the copy", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/initiatives/fernwood-tool-library");
    await page.getByRole("button", { name: "Copy link to share" }).click();

    await expect(main(page).getByText("Link copied")).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      page.url(),
    );
  });

  test("a signed out visitor's Save for later heart leads to log in and back", async ({
    page,
  }) => {
    await page.goto("/initiatives/fernwood-tool-library");

    await expect(
      page.getByRole("button", { name: "Save for later" }),
    ).toHaveCount(0);
    await page.getByRole("link", { name: "Save for later" }).click();

    await expect(page).toHaveURL(
      /\/login\?next=%2Finitiatives%2Ffernwood-tool-library$/,
    );
  });

  test("an unknown initiative is a 404", async ({ page }) => {
    const response = await page.goto("/initiatives/does-not-exist");

    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "We couldn't find that page" }),
    ).toBeVisible();
  });

  test("an unknown help kind is a 404", async ({ page }) => {
    const response = await page.goto(
      "/initiatives/fernwood-tool-library/help?kind=nope",
    );

    expect(response?.status()).toBe(404);
  });

  test("an unknown contribution receipt is a 404", async ({ page }) => {
    const response = await page.goto(
      "/contribute/confirmation?ref=00000000-0000-4000-8000-000000000000",
    );

    expect(response?.status()).toBe(404);
  });
});

test.describe("resources", () => {
  test("lists the library and filters by search, topic and format", async ({
    page,
  }) => {
    await page.goto("/resources");
    await expect(
      page.getByRole("heading", { level: 2, name: "6 resources" }),
    ).toBeVisible();

    await page.getByLabel("What are you working on?").fill("volunteer");
    await page.getByRole("button", { name: "Find resources" }).click();
    await expect(page).toHaveURL(/q=volunteer/);
    await expect(
      main(page).getByRole("heading", {
        level: 3,
        name: "Volunteer care playbook",
      }),
    ).toBeVisible();

    await page.goto("/resources");
    await page.getByLabel("Topic").selectOption("Funding");
    await page.getByRole("button", { name: "Find resources" }).click();
    await expect(
      page.getByRole("heading", { level: 2, name: "1 resource" }),
    ).toBeVisible();
    await expect(
      main(page).getByRole("heading", {
        level: 3,
        name: "Community bonds 101",
      }),
    ).toBeVisible();

    await page.goto("/resources");
    await page.getByLabel("Format").selectOption("toolkit");
    await page.getByRole("button", { name: "Find resources" }).click();
    await expect(
      page.getByRole("heading", { level: 2, name: "2 resources" }),
    ).toBeVisible();
  });

  test("a search with no match shows the empty state and clears", async ({
    page,
  }) => {
    await page.goto("/resources?q=zzzz");

    await expect(page.getByText("No resources match.")).toBeVisible();
    await page.getByRole("link", { name: "Clear filters" }).click();
    await expect(
      page.getByRole("heading", { level: 2, name: "6 resources" }),
    ).toBeVisible();
  });

  test("a resource without a file is marked Coming soon", async ({ page }) => {
    await page.goto("/resources");

    await expect(main(page).getByText("Coming soon").first()).toBeVisible();
  });
});

test.describe("events", () => {
  test("shows the latest initiative updates and links to the initiative", async ({
    page,
  }) => {
    await page.goto("/events");

    await expect(page.getByText("The laser cutter is installed")).toBeVisible();
    await main(page)
      .getByRole("heading", { level: 3, name: "Fernwood Tool Library" })
      .getByRole("link")
      .click();
    await expect(page).toHaveURL(/\/initiatives\/fernwood-tool-library$/);
  });

  test("the summit and circle prompts lead to the contact page", async ({
    page,
  }) => {
    await page.goto("/events");
    await main(page)
      .getByRole("link", { name: "Ask for the summit recap" })
      .click();

    await expect(page).toHaveURL(/\/contact$/);
  });
});

test.describe("site navigation", () => {
  const NAV = [
    ["Initiatives", "/initiatives", "Initiatives near you"],
    ["Start", "/start", "From an idea to open doors"],
    ["Resources", "/resources", "Answers others have already found"],
    ["Events", "/events", "Where the network meets"],
    ["About", "/about", null],
    ["Contact", "/contact", "Let's talk about sharing"],
  ] as const;

  for (const [label, path, heading] of NAV) {
    test(`the header ${label} link opens ${path}`, async ({ page }) => {
      await page.goto("/");
      const nav = page.getByRole("navigation", { name: "Main" });
      // Resources is a dropdown, so open it before clicking its link
      if (label === "Resources") {
        await nav.getByRole("button", { name: "Resources" }).click();
      }
      await nav.getByRole("link", { name: label, exact: true }).click();

      await expect(page).toHaveURL(new RegExp(`${path}$`));
      if (heading) {
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(
          heading,
        );
      }
    });
  }

  test("the Resources menu also lists How It Works", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    await nav.getByRole("button", { name: "Resources" }).click();
    await nav.getByRole("link", { name: "How It Works", exact: true }).click();

    await expect(page).toHaveURL(/\/how-it-works$/);
  });

  test("the mobile menu opens, lists the pages and closes on navigation", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Menu" });

    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Contact" })
      .click();

    await expect(page).toHaveURL(/\/contact$/);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  test("the mobile menu closes on Escape", async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Menu" });

    await toggle.click();
    await page.keyboard.press("Escape");

    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  test("the footer links every page and policy", async ({ page }) => {
    await page.goto("/");
    const footer = page.getByRole("contentinfo");

    for (const [name, href] of [
      ["Start an initiative", "/start"],
      ["Incubator", "/incubator"],
      ["Membership", "/membership"],
      ["How it works", "/how-it-works"],
      ["Terms", "/terms"],
      ["Privacy", "/privacy"],
      ["Cookies", "/cookies"],
      ["Accessibility", "/accessibility"],
      ["Donations", "/donation-policy"],
      ["Refunds", "/refunds"],
    ]) {
      await expect(
        footer.getByRole("link", { name, exact: true }),
      ).toHaveAttribute("href", href);
    }
  });

  for (const [path, title] of [
    ["/terms", "Terms of service"],
    ["/privacy", "Privacy policy"],
    ["/cookies", "Cookie policy"],
    ["/donation-policy", "Donation policy"],
    ["/refunds", "Refund policy"],
    ["/accessibility", "Accessibility statement"],
  ] as const) {
    test(`${path} shows its policy`, async ({ page }) => {
      await page.goto(path);

      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        title,
      );
    });
  }

  test("an FAQ question opens and closes its answer", async ({ page }) => {
    await page.goto("/contact");
    const questions = page.locator(".faq-q button");
    const second = questions.nth(1);

    await expect(second).toHaveAttribute("aria-expanded", "false");
    await second.click();
    await expect(second).toHaveAttribute("aria-expanded", "true");
    await second.click();
    await expect(second).toHaveAttribute("aria-expanded", "false");
  });
});

test.describe("start, incubator and membership", () => {
  test("a signed out visitor sees three ways to start", async ({ page }) => {
    await page.goto("/start");

    for (const name of [
      "Propose an initiative",
      "Support one near you",
      "Create an organizer account",
    ]) {
      await expect(
        main(page).getByRole("heading", { level: 2, name }),
      ).toBeVisible();
    }
  });

  test("a signed out visitor logs in to propose and returns to the form", async ({
    page,
  }) => {
    await page.goto("/start");
    const propose = main(page).getByRole("link", { name: "Log in to propose" });

    await expect(propose.first()).toHaveAttribute(
      "href",
      "/login?next=%2Forganizer%2Finitiatives%2Fnew",
    );
    await expect(main(page).getByText("Coming soon")).toHaveCount(0);
  });

  test("Create an organizer account opens sign up as an organizer", async ({
    page,
  }) => {
    await page.goto("/start");
    await main(page)
      .getByRole("link", { name: "Create an organizer account" })
      .click();

    await expect(page).toHaveURL(/\/signup\?role=organizer$/);
    await expect(
      page.getByRole("radio", { name: "Propose or run an initiative" }),
    ).toBeChecked();
  });

  test("Browse initiatives on start opens the list", async ({ page }) => {
    await page.goto("/start");
    await main(page)
      .getByRole("link", { name: "Browse initiatives" })
      .first()
      .click();

    await expect(page).toHaveURL(/\/initiatives$/);
  });

  test("membership leads to the organizer sign up", async ({ page }) => {
    await page.goto("/membership");

    await expect(
      main(page)
        .getByRole("link", { name: /organizer account/i })
        .first(),
    ).toHaveAttribute("href", "/signup?role=organizer");
  });

  test("the incubator leads to the start page", async ({ page }) => {
    await page.goto("/incubator");
    await main(page)
      .getByRole("link", { name: "Start an initiative" })
      .first()
      .click();

    await expect(page).toHaveURL(/\/start$/);
  });
});

test.describe("about and how it works", () => {
  test("the about tracks lead to browse, start and organizer sign up", async ({
    page,
  }) => {
    await page.goto("/about");
    const tracks = main(page);

    await expect(
      tracks.getByRole("link", { name: "Browse the map" }),
    ).toHaveAttribute("href", "/initiatives");
    await expect(
      tracks.getByRole("link", { name: "Start an initiative" }).first(),
    ).toHaveAttribute("href", "/start");
    await expect(
      tracks.getByRole("link", { name: "See what you get" }),
    ).toHaveAttribute("href", "/signup?role=organizer");
  });

  test("how it works leads supporters to browse and organizers to start", async ({
    page,
  }) => {
    await page.goto("/how-it-works");

    await main(page)
      .getByRole("link", { name: "Browse initiatives" })
      .first()
      .click();
    await expect(page).toHaveURL(/\/initiatives$/);

    await page.goBack();
    await main(page).getByRole("link", { name: "Start an initiative" }).click();
    await expect(page).toHaveURL(/\/start$/);
  });
});
