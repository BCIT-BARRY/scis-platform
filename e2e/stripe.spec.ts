import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
import Stripe from "stripe";
import { E2E_WEBHOOK_SECRET } from "./helpers";

const INITIATIVE = "sidney-repair-collective";

const ids = (testInfo: { testId: string; retry: number }) =>
  `${testInfo.testId.replace(/\W/g, "")}${testInfo.retry}`;

async function sendEvent(
  request: APIRequestContext,
  type: string,
  object: Record<string, unknown>,
  id: string,
) {
  const payload = JSON.stringify({
    id: `evt_${id}`,
    object: "event",
    type,
    data: { object },
  });
  return request.post("/api/stripe/webhook", {
    headers: {
      "content-type": "application/json",
      "stripe-signature": Stripe.webhooks.generateTestHeaderString({
        payload,
        secret: E2E_WEBHOOK_SECRET,
      }),
    },
    data: payload,
  });
}

const session = (
  id: string,
  fields: Record<string, unknown> & { frequency: "once" | "monthly" },
) => ({
  id: `cs_test_${id}`,
  object: "checkout.session",
  payment_status: "paid",
  amount_total: fields.frequency === "monthly" ? 1000 : 2500,
  customer_details: { email: `donor-${id}@example.com`, name: "Dana Donor" },
  metadata: {
    initiativeId: INITIATIVE,
    name: "Dana Donor",
    email: `donor-${id}@example.com`,
    userId: "",
    frequency: fields.frequency,
  },
  ...fields,
});

async function raised(page: Page) {
  await page.goto(`/initiatives/${INITIATIVE}`);
  const text = await page
    .getByText("raised so far")
    .locator("..")
    .locator("b")
    .innerText();
  return Number(text.replace(/\D/g, ""));
}

test.describe("Stripe checkout events", () => {
  test("an unsigned or badly signed event is rejected with 400", async ({
    request,
  }) => {
    const body = JSON.stringify({ id: "evt_bad", type: "invoice.paid" });
    const unsigned = await request.post("/api/stripe/webhook", { data: body });
    const forged = await request.post("/api/stripe/webhook", {
      headers: {
        "content-type": "application/json",
        "stripe-signature": Stripe.webhooks.generateTestHeaderString({
          payload: body,
          secret: "whsec_not_the_real_secret",
        }),
      },
      data: body,
    });

    expect(unsigned.status()).toBe(400);
    expect(forged.status()).toBe(400);
  });

  test("a one time contribution is recorded once and shows on its receipt", async ({
    page,
    request,
  }, testInfo) => {
    const id = ids(testInfo);
    const before = await raised(page);
    const completed = session(id, {
      frequency: "once",
      payment_intent: `pi_${id}`,
    });

    for (const attempt of ["a", "b"]) {
      const response = await sendEvent(
        request,
        "checkout.session.completed",
        completed,
        `${id}${attempt}`,
      );
      expect(response.status()).toBe(200);
    }

    expect(await raised(page)).toBe(before + 25);
    await page.goto(`/contribute/confirmation?session_id=cs_test_${id}`);
    await expect(
      page.getByRole("heading", { level: 1, name: "Contribution received" }),
    ).toBeVisible();
    await expect(page.getByText("$25.00")).toBeVisible();
  });

  test("a delayed payment is recorded when it succeeds", async ({
    page,
    request,
  }, testInfo) => {
    const id = ids(testInfo);
    const before = await raised(page);
    const delayed = session(id, { frequency: "once" });

    await sendEvent(
      request,
      "checkout.session.async_payment_succeeded",
      delayed,
      id,
    );

    expect(await raised(page)).toBe(before + 25);
  });

  test("a monthly contribution and its renewal are both recorded", async ({
    page,
    request,
  }, testInfo) => {
    const id = ids(testInfo);
    const before = await raised(page);
    const subscription = `sub_${id}`;

    await sendEvent(
      request,
      "checkout.session.completed",
      session(id, {
        frequency: "monthly",
        subscription,
        invoice: `in_${id}`,
      }),
      id,
    );
    expect(await raised(page)).toBe(before + 10);

    const renewal = {
      id: `in_${id}renewal`,
      object: "invoice",
      billing_reason: "subscription_cycle",
      amount_paid: 1000,
      customer_email: `donor-${id}@example.com`,
      parent: {
        subscription_details: {
          subscription,
          metadata: { initiativeId: INITIATIVE, name: "Dana Donor" },
        },
      },
    };
    for (const attempt of ["a", "b"]) {
      await sendEvent(request, "invoice.paid", renewal, `${id}${attempt}`);
    }
    expect(await raised(page)).toBe(before + 20);

    await page.goto(`/contribute/confirmation?session_id=cs_test_${id}`);
    await expect(page.getByText("$10.00 monthly")).toBeVisible();
  });

  test("a refund lowers the total once and the receipt shows it", async ({
    page,
    request,
  }, testInfo) => {
    const id = ids(testInfo);
    const before = await raised(page);
    await sendEvent(
      request,
      "checkout.session.completed",
      session(id, { frequency: "once", payment_intent: `pi_${id}` }),
      id,
    );
    expect(await raised(page)).toBe(before + 25);

    const refunded = {
      id: `ch_${id}`,
      object: "charge",
      payment_intent: `pi_${id}`,
      amount: 2500,
      amount_refunded: 2500,
      refunded: true,
    };
    for (const attempt of ["a", "b"]) {
      const response = await sendEvent(
        request,
        "charge.refunded",
        refunded,
        `${id}${attempt}`,
      );
      expect(response.status()).toBe(200);
    }

    expect(await raised(page)).toBe(before);
    await page.goto(`/contribute/confirmation?session_id=cs_test_${id}`);
    await expect(page.getByText("Refunded", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Email my receipt again" }),
    ).toHaveCount(0);
  });

  test("a receipt can be sent again once, then asks to wait", async ({
    page,
    request,
  }, testInfo) => {
    const id = ids(testInfo);
    await sendEvent(
      request,
      "checkout.session.completed",
      session(id, { frequency: "once" }),
      id,
    );
    await page.goto(`/contribute/confirmation?session_id=cs_test_${id}`);
    const resend = page.getByRole("button", { name: "Email my receipt again" });

    await resend.click();
    await expect(page.getByText("We sent your receipt again.")).toBeVisible();
    await resend.click();
    await expect(
      page.getByText(
        "A receipt was sent recently. Please try again in an hour.",
      ),
    ).toBeVisible();
  });
});
