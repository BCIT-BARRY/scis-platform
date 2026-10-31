import type Stripe from "stripe";
import { beforeEach, expect, test, vi } from "vitest";
import {
  recordCheckoutSession,
  recordRefund,
  recordRenewalInvoice,
} from "./contributions";

const mocks = vi.hoisted(() => ({
  getInitiative: vi.fn(),
  contributionByStripe: vi.fn(),
  recordContribution: vi.fn(),
  refundContribution: vi.fn(),
  invoicePaymentsList: vi.fn(),
}));

vi.mock("@/lib/stripe", () => ({
  stripe: () => ({ invoicePayments: { list: mocks.invoicePaymentsList } }),
}));
vi.mock("@/lib/data/initiatives", () => ({
  getInitiative: mocks.getInitiative,
}));
vi.mock("@/lib/data/participation", () => ({
  contributionByStripe: mocks.contributionByStripe,
  recordContribution: mocks.recordContribution,
  refundContribution: mocks.refundContribution,
}));

const session = (overrides: Partial<Stripe.Checkout.Session> = {}) =>
  ({
    id: "cs_test_1",
    mode: "payment",
    payment_status: "paid",
    amount_total: 2500,
    metadata: { initiativeId: "garden", email: "meta@example.test" },
    customer_details: { email: "card@example.test" },
    ...overrides,
  }) as Stripe.Checkout.Session;

beforeEach(() => {
  vi.resetAllMocks();
  mocks.getInitiative.mockResolvedValue({ id: "garden", name: "Garden" });
  mocks.recordContribution.mockResolvedValue({ id: "c1" });
});

test.each(["payment", "subscription"] as const)(
  "%s mode records nothing until the session is paid",
  async (mode) => {
    for (const status of ["unpaid", "no_payment_required"] as const) {
      await recordCheckoutSession(session({ mode, payment_status: status }));
    }
    expect(mocks.recordContribution).not.toHaveBeenCalled();
  },
);

test("a paid session is recorded and the receipt goes to the payer email", async () => {
  await recordCheckoutSession(session());
  expect(mocks.recordContribution).toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({ email: "card@example.test", amountCents: 2500 }),
  );
});

test("the metadata email is used when Stripe has no payer email", async () => {
  await recordCheckoutSession(session({ customer_details: null }));
  expect(mocks.recordContribution).toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({ email: "meta@example.test" }),
  );
});

test("a paid session for an unknown initiative throws so Stripe retries", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.getInitiative.mockResolvedValue(undefined);
  await expect(recordCheckoutSession(session())).rejects.toThrow(
    "Unknown initiative",
  );
  expect(mocks.recordContribution).not.toHaveBeenCalled();
});

test("a lost webhook race returns the contribution the winner stored", async () => {
  mocks.recordContribution.mockRejectedValue(
    Object.assign(new Error("duplicate"), { code: "23505" }),
  );
  mocks.contributionByStripe
    .mockResolvedValueOnce(undefined)
    .mockResolvedValueOnce({ id: "winner" });

  await expect(recordCheckoutSession(session())).resolves.toEqual({
    id: "winner",
  });
  expect(mocks.contributionByStripe).toHaveBeenLastCalledWith(
    "stripeSessionId",
    "cs_test_1",
  );
});

test("other write failures still throw", async () => {
  mocks.recordContribution.mockRejectedValue(new Error("connection lost"));
  await expect(recordCheckoutSession(session())).rejects.toThrow(
    "connection lost",
  );
});

const charge = (overrides: Partial<Stripe.Charge> = {}) =>
  ({
    id: "ch_1",
    payment_intent: "pi_1",
    amount_refunded: 2500,
    ...overrides,
  }) as Stripe.Charge;

test("a refund finds the contribution by payment intent", async () => {
  mocks.contributionByStripe.mockResolvedValue({ id: "c1" });
  mocks.refundContribution.mockResolvedValue({ id: "c1" });

  await recordRefund(charge());

  expect(mocks.contributionByStripe).toHaveBeenCalledWith(
    "stripePaymentIntentId",
    "pi_1",
  );
  expect(mocks.refundContribution).toHaveBeenCalledWith({ id: "c1" }, 2500);
  expect(mocks.invoicePaymentsList).not.toHaveBeenCalled();
});

test("a subscription refund finds the contribution through its invoice", async () => {
  mocks.contributionByStripe
    .mockResolvedValueOnce(undefined)
    .mockResolvedValueOnce({ id: "c2" });
  mocks.invoicePaymentsList.mockResolvedValue({ data: [{ invoice: "in_1" }] });

  await recordRefund(charge());

  expect(mocks.contributionByStripe).toHaveBeenLastCalledWith(
    "stripeInvoiceId",
    "in_1",
  );
  expect(mocks.refundContribution).toHaveBeenCalledWith({ id: "c2" }, 2500);
});

test("a refund for a charge the site does not know changes nothing", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.contributionByStripe.mockResolvedValue(undefined);
  mocks.invoicePaymentsList.mockResolvedValue({ data: [] });

  await expect(recordRefund(charge())).resolves.toBeNull();
  expect(mocks.refundContribution).not.toHaveBeenCalled();
});

test("a lost renewal race returns the stored invoice contribution", async () => {
  mocks.recordContribution.mockRejectedValue({
    cause: { code: "23505" },
  });
  mocks.contributionByStripe
    .mockResolvedValueOnce(undefined)
    .mockResolvedValueOnce({ id: "winner" });
  const invoice = {
    id: "in_1",
    billing_reason: "subscription_cycle",
    amount_paid: 1000,
    parent: { subscription_details: { metadata: { initiativeId: "garden" } } },
  } as unknown as Stripe.Invoice;

  await expect(recordRenewalInvoice(invoice)).resolves.toEqual({
    id: "winner",
  });
});
