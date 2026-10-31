import { beforeEach, expect, test, vi } from "vitest";
import { POST } from "./route";

const mocks = vi.hoisted(() => ({
  constructEvent: vi.fn(),
  recordCheckoutSession: vi.fn(),
  recordRefund: vi.fn(),
  recordRenewalInvoice: vi.fn(),
}));

vi.mock("@/lib/stripe", () => ({
  webhooks: { constructEvent: mocks.constructEvent },
}));
vi.mock("@/lib/contributions", () => ({
  recordCheckoutSession: mocks.recordCheckoutSession,
  recordRefund: mocks.recordRefund,
  recordRenewalInvoice: mocks.recordRenewalInvoice,
}));

const request = () =>
  new Request("http://localhost/api/stripe/webhook", {
    method: "POST",
    headers: { "stripe-signature": "t=1,v1=x" },
    body: "{}",
  });

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_test");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

test("a bad signature returns a fixed message, not the Stripe error", async () => {
  mocks.constructEvent.mockImplementation(() => {
    throw new Error("No signatures found matching the expected signature");
  });
  const response = await POST(request());
  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({ error: "Invalid signature" });
});

test("a failed recording returns 500 so Stripe retries", async () => {
  mocks.constructEvent.mockReturnValue({
    id: "evt_1",
    type: "checkout.session.completed",
    data: { object: {} },
  });
  mocks.recordCheckoutSession.mockRejectedValue(
    new Error("Unknown initiative"),
  );
  const response = await POST(request());
  expect(response.status).toBe(500);
  expect(await response.json()).toEqual({ error: "Processing failed" });
});

test("a refunded charge is recorded and acknowledged", async () => {
  const charge = { id: "ch_1" };
  mocks.constructEvent.mockReturnValue({
    id: "evt_3",
    type: "charge.refunded",
    data: { object: charge },
  });
  const response = await POST(request());
  expect(response.status).toBe(200);
  expect(mocks.recordRefund).toHaveBeenCalledWith(charge);
});

test("an async payment success is recorded and acknowledged", async () => {
  mocks.constructEvent.mockReturnValue({
    id: "evt_2",
    type: "checkout.session.async_payment_succeeded",
    data: { object: {} },
  });
  const response = await POST(request());
  expect(response.status).toBe(200);
  expect(mocks.recordCheckoutSession).toHaveBeenCalledOnce();
});
