import { afterEach, beforeEach, expect, test, vi } from "vitest";

const send = vi.hoisted(() => vi.fn());
const batchSend = vi.hoisted(() => vi.fn());
const repo = vi.hoisted(() => ({
  saveContactMessage: vi.fn(),
  countMessagesSince: vi.fn(),
  addSupport: vi.fn(),
  addContribution: vi.fn(),
  getInitiative: vi.fn(),
  refundContribution: vi.fn(),
  claimReceiptResend: vi.fn(),
  addOffer: vi.fn(),
  addNotification: vi.fn(),
  addUpdate: vi.fn(),
  getUser: vi.fn(),
  supportsFor: vi.fn(),
  userContacts: vi.fn(),
  suppressedEmails: vi.fn(),
}));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
    batch = { send: batchSend };
  },
}));
vi.mock("./index", () => ({ repo }));

const visitor = {
  name: "Pat Lee",
  email: "pat@example.org",
  message: "Do you run a tool library?",
};

const initiativeAt = (stage: string) =>
  ({
    id: "tool-library",
    name: "Tool Library",
    stage,
    ownerId: "owner-1",
  }) as never;
const initiative = initiativeAt("interest");

async function load(env: Record<string, string> = {}) {
  vi.resetModules();
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubEnv("EMAIL_DOMAIN", "example.org");
  vi.stubEnv("SCIS_CONTACT_EMAIL", "staff@example.org");
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  return import("./participation");
}

const sentTo = () => send.mock.calls.map(([payload]) => payload.to);

beforeEach(() => {
  send.mockReset().mockResolvedValue({ data: {}, error: null });
  batchSend.mockReset().mockResolvedValue({ data: [], error: null });
  for (const method of Object.values(repo)) method.mockReset();
  repo.saveContactMessage.mockImplementation(async (message) => message);
  repo.countMessagesSince.mockResolvedValue(0);
  repo.addSupport.mockResolvedValue(true);
  repo.addOffer.mockResolvedValue({});
  repo.addUpdate.mockResolvedValue({ id: "u1" });
  repo.getUser.mockResolvedValue({
    email: "owner@example.org",
    emailUpdates: true,
  });
  repo.supportsFor.mockResolvedValue([]);
  repo.userContacts.mockResolvedValue([]);
  repo.suppressedEmails.mockResolvedValue(new Set());
});
afterEach(() => vi.unstubAllEnvs());

test("the contact form notifies staff with the visitor as reply to and thanks the visitor", async () => {
  const { saveContactMessage } = await load();
  await saveContactMessage(visitor);

  const [notice, acknowledgement] = send.mock.calls.map(([payload]) => payload);
  expect(notice.to).toBe("staff@example.org");
  expect(notice.replyTo).toBe("pat@example.org");
  expect(notice.tags).toEqual([{ name: "category", value: "contact" }]);
  expect(notice.text).toContain("Do you run a tool library?");
  expect(acknowledgement.to).toBe("pat@example.org");
  expect(acknowledgement.subject).toBe("We received your message");
  expect(acknowledgement.replyTo).toBe(
    "Sharing & Circular Support <support@example.org>",
  );
  expect(acknowledgement.tags).toEqual([
    { name: "category", value: "account" },
  ]);
});

test("the acknowledgement never echoes the visitor's name", async () => {
  const { saveContactMessage } = await load();
  await saveContactMessage({
    ...visitor,
    name: "Visit https://evil.example.com",
  });

  const acknowledgement = send.mock.calls[1][0];
  expect(acknowledgement.text).not.toContain("evil");
  expect(acknowledgement.html).not.toContain("evil");
});

test("a second message within 24 hours is stored and sent to staff without another acknowledgement", async () => {
  const { saveContactMessage } = await load();
  repo.countMessagesSince.mockResolvedValue(1);

  await saveContactMessage(visitor);

  const [email, since] = repo.countMessagesSince.mock.calls[0];
  expect(email).toBe("pat@example.org");
  expect(Date.now() - since.getTime()).toBeGreaterThanOrEqual(24 * 3600 * 1000);
  expect(repo.saveContactMessage).toHaveBeenCalledWith(visitor);
  expect(sentTo()).toEqual(["staff@example.org"]);
});

test("the contact form still thanks the visitor when no staff inbox is set", async () => {
  const { saveContactMessage } = await load({ SCIS_CONTACT_EMAIL: "" });
  vi.spyOn(console, "info").mockImplementation(() => {});

  await saveContactMessage(visitor);

  expect(sentTo()).toEqual(["pat@example.org"]);
});

test("production requires the staff inbox, after the message is stored", async () => {
  const { saveContactMessage } = await load({
    VERCEL_ENV: "production",
    SCIS_CONTACT_EMAIL: "",
  });

  await expect(saveContactMessage(visitor)).rejects.toThrow(
    "SCIS_CONTACT_EMAIL is not set",
  );
  expect(repo.saveContactMessage).toHaveBeenCalled();
});

test("a receipt shows the Vancouver date, the short reference and a Stripe derived key", async () => {
  const { sendReceipt } = await load();
  await sendReceipt(
    { name: "Tool Library" } as never,
    {
      id: "abcdef12-0000-4000-8000-000000000000",
      email: "pat@example.org",
      amountCents: 2500,
      frequency: "monthly",
      createdAt: new Date("2026-01-02T03:00:00Z"),
      stripeSessionId: "cs_test_1",
      stripeInvoiceId: null,
    } as never,
  );

  const [payload, options] = send.mock.calls[0];
  expect(payload.from).toBe(
    "Sharing & Circular Receipts <receipts@example.org>",
  );
  expect(payload.subject).toBe(
    "Receipt for your monthly $25.00 gift to Tool Library",
  );
  expect(payload.text).toContain("$25.00 every month to Tool Library");
  expect(payload.text).toContain("Reference: ABCDEF12");
  expect(payload.text).toContain("Amount: $25.00");
  expect(payload.html).toContain("ABCDEF12");
  expect(payload.text).toContain("Date: Jan 1, 2026");
  expect(options).toEqual({ idempotencyKey: "receipt-cs_test_1" });
});

test("the receipt goes out even when telling the owner fails", async () => {
  const { recordContribution } = await load();
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  repo.addContribution.mockResolvedValue({
    id: "abcdef12-0000-4000-8000-000000000000",
    email: "pat@example.org",
    amountCents: 1000,
    frequency: "once",
    createdAt: new Date(),
    stripeSessionId: null,
    stripeInvoiceId: null,
  });
  repo.addNotification.mockRejectedValue(new Error("db down"));

  const contribution = await recordContribution(initiative, {
    userId: null,
    name: "Pat",
    email: "pat@example.org",
    amountCents: 1000,
    frequency: "once",
    stripeSessionId: null,
    stripeInvoiceId: null,
    stripeSubscriptionId: null,
  });

  expect(contribution.amountCents).toBe(1000);
  expect(sentTo()).toEqual(["pat@example.org"]);
  expect(error).toHaveBeenCalled();
  error.mockRestore();
});

const gift = {
  id: "abcdef12-0000-4000-8000-000000000000",
  initiativeId: "tool-library",
  email: "pat@example.org",
  amountCents: 2500,
  refundedCents: 0,
  frequency: "once",
  createdAt: new Date("2026-01-01T12:00:00Z"),
  stripeSessionId: "cs_test_1",
  stripeInvoiceId: null,
};

test("a refund emails the supporter once and a repeat sends nothing", async () => {
  const { refundContribution } = await load();
  repo.getInitiative.mockResolvedValue(initiative);
  repo.refundContribution
    .mockResolvedValueOnce({
      contribution: { ...gift, refundedCents: 2500 },
      addedCents: 2500,
    })
    .mockResolvedValueOnce(undefined);

  await refundContribution(gift as never, 2500);
  await refundContribution(gift as never, 2500);

  expect(send).toHaveBeenCalledTimes(1);
  const [payload, options] = send.mock.calls[0];
  expect(payload.to).toBe("pat@example.org");
  expect(payload.subject).toBe("Refund of $25.00 from Tool Library");
  expect(options).toEqual({ idempotencyKey: `refund-${gift.id}-2500` });
});

test("a receipt resend is sent once, then asks the supporter to wait", async () => {
  const { resendReceipt } = await load();
  repo.getInitiative.mockResolvedValue(initiative);
  repo.claimReceiptResend
    .mockResolvedValueOnce(true)
    .mockResolvedValueOnce(false);

  expect(await resendReceipt(gift as never)).toBe("sent");
  expect(await resendReceipt(gift as never)).toBe("wait");
  expect(send).toHaveBeenCalledTimes(1);
});

test("a refunded contribution is not resent", async () => {
  const { resendReceipt } = await load();

  expect(await resendReceipt({ ...gift, refundedCents: 2500 } as never)).toBe(
    "refunded",
  );
  expect(repo.claimReceiptResend).not.toHaveBeenCalled();
  expect(send).not.toHaveBeenCalled();
});

test("owner emails honour the owner's email updates setting", async () => {
  const { addOffer } = await load();
  const offer = {
    kind: "volunteer",
    name: "Sam",
    email: "sam@example.org",
    note: "",
  };

  await addOffer(initiative, offer as never, null);
  repo.getUser.mockResolvedValue({
    email: "owner@example.org",
    emailUpdates: false,
  });
  await addOffer(initiative, offer as never, null);

  expect(sentTo()).toEqual(["owner@example.org"]);
});

test("an offer notice carries the stored fallback note and replies to the volunteer", async () => {
  const { addOffer } = await load();
  await addOffer(
    initiative,
    { kind: "volunteer", name: "Sam", email: "sam@example.org", note: "" },
    null,
  );

  const payload = send.mock.calls[0][0];
  expect(payload.replyTo).toBe("sam@example.org");
  expect(payload.html).toContain("/initiatives/tool-library");
  expect(payload.html).not.toContain("/organizer");
  expect(payload.text).toContain("Sam (sam@example.org): Volunteer offer");
  expect(repo.addOffer).toHaveBeenCalledWith(
    expect.objectContaining({ note: "Volunteer offer" }),
  );
});

test("a repeat support sends no owner notice and no acknowledgement", async () => {
  const { addSupport } = await load();
  const input = {
    name: "Pat Lee",
    email: "pat@example.org",
    postalCode: "V8X 2P6",
  };

  await addSupport(initiative, input, null);
  repo.addSupport.mockResolvedValue(false);
  await addSupport(initiative, input, null);

  expect(sentTo()).toEqual(["owner@example.org", "pat@example.org"]);
  expect(repo.addNotification).toHaveBeenCalledTimes(1);
});

test("only early stages count a support toward the goal", async () => {
  const { addSupport } = await load();
  const input = {
    name: "Pat Lee",
    email: "pat@example.org",
    postalCode: "V8X 2P6",
  };

  await addSupport(initiativeAt("active"), input, null);
  await addSupport(initiativeAt("forming"), input, null);

  expect(repo.addSupport.mock.calls.map(([, counts]) => counts)).toEqual([
    false,
    true,
  ]);
});

test("an update reaches each address once, skips opted out accounts and is batched", async () => {
  const { postUpdate } = await load();
  repo.supportsFor.mockResolvedValue([
    { userId: null, email: "Pat@Example.org" },
    { userId: null, email: "pat@example.org" },
    { userId: "u-in", email: "typed@example.org" },
    { userId: "u-out", email: "out@example.org" },
  ]);
  repo.userContacts.mockResolvedValue([
    { id: "u-in", email: "account@example.org", emailUpdates: true },
    { id: "u-out", email: "out@example.org", emailUpdates: false },
  ]);

  await postUpdate(initiative, "We opened the doors.");

  expect(repo.userContacts).toHaveBeenCalledTimes(1);
  expect(repo.getUser).not.toHaveBeenCalled();
  expect(send).not.toHaveBeenCalled();
  expect(batchSend).toHaveBeenCalledTimes(1);
  const [payloads, options] = batchSend.mock.calls[0];
  expect(payloads.map((p: { to: string }) => p.to)).toEqual([
    "pat@example.org",
    "account@example.org",
  ]);
  expect(payloads[0].headers["List-Unsubscribe"]).toContain("unsubscribe");
  expect(options).toEqual({ idempotencyKey: "update-u1-0" });
});

test("an update skips suppressed addresses, guests included", async () => {
  const { postUpdate } = await load();
  repo.supportsFor.mockResolvedValue([
    { userId: null, email: "Guest@Example.org" },
    { userId: null, email: "keep@example.org" },
  ]);
  repo.suppressedEmails.mockResolvedValue(new Set(["guest@example.org"]));

  await postUpdate(initiative, "We opened the doors.");

  expect(repo.suppressedEmails).toHaveBeenCalledWith([
    "guest@example.org",
    "keep@example.org",
  ]);
  const [payloads] = batchSend.mock.calls[0];
  expect(payloads.map((p: { to: string }) => p.to)).toEqual([
    "keep@example.org",
  ]);
});
