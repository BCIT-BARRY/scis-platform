import { afterEach, expect, test, vi } from "vitest";
import { emptyDb, memoryRepo } from "./memory";
import { sampleDb } from "./seed";

afterEach(() => vi.useRealTimers());

const payment = (initiativeId: string) => ({
  initiativeId,
  userId: null,
  name: "Supporter",
  email: "",
  amountCents: 2500,
  frequency: "once" as const,
  stripeSessionId: "cs_test_1",
  stripeInvoiceId: null,
  stripeSubscriptionId: null,
});

test("a contribution raises the initiative total once per Stripe payment", async () => {
  const repo = memoryRepo(sampleDb());
  const [initiative] = await repo.allInitiatives();
  const before = initiative.raisedCents;

  await repo.addContribution(payment(initiative.id));
  await expect(repo.addContribution(payment(initiative.id))).rejects.toThrow();

  expect((await repo.getInitiative(initiative.id))!.raisedCents).toBe(
    before + 2500,
  );
});

test("a refund lowers the initiative total once and ignores repeats and stale totals", async () => {
  const repo = memoryRepo(sampleDb());
  const [initiative] = await repo.allInitiatives();
  const before = initiative.raisedCents;
  const { id } = await repo.addContribution(payment(initiative.id));

  expect((await repo.refundContribution(id, 1000))?.addedCents).toBe(1000);
  expect(await repo.refundContribution(id, 1000)).toBeUndefined();
  expect(await repo.refundContribution(id, 500)).toBeUndefined();
  expect((await repo.refundContribution(id, 9999))?.addedCents).toBe(1500);

  expect((await repo.getContribution(id))!.refundedCents).toBe(2500);
  expect((await repo.getInitiative(initiative.id))!.raisedCents).toBe(before);
});

test("a receipt resend is claimed once per window", async () => {
  const repo = memoryRepo(sampleDb());
  const [initiative] = await repo.allInitiatives();
  const { id } = await repo.addContribution(payment(initiative.id));
  const hourAgo = () => new Date(Date.now() - 60 * 60 * 1000);

  expect(await repo.claimReceiptResend(id, hourAgo())).toBe(true);
  expect(await repo.claimReceiptResend(id, hourAgo())).toBe(false);
  expect(await repo.claimReceiptResend(id, new Date(Date.now() + 1000))).toBe(
    true,
  );
});

test("an email registers only one account", async () => {
  const repo = memoryRepo(sampleDb());
  const input = {
    name: "Pat",
    email: "Pat@Example.test",
    role: "supporter" as const,
    postalCode: "V8X 2P6",
  };

  await repo.createUser(input);
  await expect(
    repo.createUser({ ...input, email: "pat@example.test" }),
  ).rejects.toThrow("Email is already registered");
});

test("browse filters match by name, place and type, and hide unlisted initiatives", async () => {
  const repo = memoryRepo(sampleDb());
  const all = await repo.listInitiatives();
  const target = all[0];

  expect(
    (await repo.listInitiatives({ q: target.city.toUpperCase() })).map(
      (i) => i.id,
    ),
  ).toContain(target.id);
  expect(
    (await repo.listInitiatives({ type: target.type })).every(
      (i) => i.type === target.type,
    ),
  ).toBe(true);
  expect(
    (await repo.listInitiatives({ stage: target.stage })).every(
      (i) => i.stage === target.stage,
    ),
  ).toBe(true);
  expect(await repo.listInitiatives({ q: "no such place" })).toEqual([]);

  await repo.updateInitiative(target.id, { status: "pending" });
  expect((await repo.listInitiatives()).map((i) => i.id)).not.toContain(
    target.id,
  );
});

test("recent updates list newest first and skip initiatives that are not published", async () => {
  const repo = memoryRepo(sampleDb());
  const [first, second] = await repo.listInitiatives();
  const hidden = (await repo.allInitiatives()).find(
    (i) => i.id !== first.id && i.id !== second.id,
  )!;
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2031-01-01"));
  await repo.addUpdate(first.id, "older");
  vi.setSystemTime(new Date("2031-01-02"));
  await repo.addUpdate(second.id, "newer");
  await repo.updateInitiative(hidden.id, { status: "archived" });
  await repo.addUpdate(hidden.id, "hidden");

  const recent = await repo.recentUpdates(10);

  expect(recent.map((u) => u.body)).not.toContain("hidden");
  expect(recent.slice(0, 2).map((u) => u.initiativeName)).toEqual([
    second.name,
    first.name,
  ]);
  expect(await repo.recentUpdates(1)).toHaveLength(1);
});

test("an email supports an initiative once, ignoring case, and counts once", async () => {
  const repo = memoryRepo(sampleDb());
  const [target] = await repo.listInitiatives();
  const before = target.supporters;
  const support = {
    initiativeId: target.id,
    userId: null,
    name: "Pat",
    email: "Pat@Example.test",
    postalCode: "V8X 2P6",
  };

  expect(await repo.addSupport(support, true)).toBe(true);
  expect(
    await repo.addSupport({ ...support, email: "pat@example.test" }, true),
  ).toBe(false);

  expect((await repo.getInitiative(target.id))!.supporters).toBe(before + 1);
  expect(
    (await repo.supportsFor(target.id)).filter(
      (s) => s.email.toLowerCase() === "pat@example.test",
    ),
  ).toHaveLength(1);
});

test("a support at a stage that does not count leaves the total alone", async () => {
  const repo = memoryRepo(sampleDb());
  const [target] = await repo.listInitiatives();

  await repo.addSupport(
    {
      initiativeId: target.id,
      userId: null,
      name: "Pat",
      email: "pat@example.test",
      postalCode: "",
    },
    false,
  );

  expect((await repo.getInitiative(target.id))!.supporters).toBe(
    target.supporters,
  );
});

test("messages are counted per address inside the window", async () => {
  const repo = memoryRepo(sampleDb());
  const hourAgo = new Date(Date.now() - 3600 * 1000);

  await repo.saveContactMessage({
    name: "Pat",
    email: "Pat@Example.test",
    message: "Hello",
  });

  expect(await repo.countMessagesSince("pat@example.test", hourAgo)).toBe(1);
  expect(await repo.countMessagesSince("lee@example.test", hourAgo)).toBe(0);
  expect(
    await repo.countMessagesSince(
      "pat@example.test",
      new Date(Date.now() + 1000),
    ),
  ).toBe(0);
});

test("user contacts returns only the requested accounts", async () => {
  const repo = memoryRepo(sampleDb());
  const a = await repo.createUser({
    name: "A",
    email: "a@example.test",
    role: "supporter",
    postalCode: "",
  });
  await repo.createUser({
    name: "B",
    email: "b@example.test",
    role: "supporter",
    postalCode: "",
  });

  expect(await repo.userContacts([a.id])).toEqual([
    { id: a.id, email: "a@example.test", emailUpdates: true },
  ]);
});

test("a pending invite is a listed address whose account has no password yet", async () => {
  const repo = memoryRepo(emptyDb());
  const account = {
    name: "Pat",
    email: "pat@example.test",
    role: "admin" as const,
    postalCode: "",
  };

  await repo.addAdminEmail("Pat@Example.test");
  await repo.addAdminEmail("pat@example.test");
  expect(await repo.pendingInvites()).toEqual([]);

  const pat = await repo.createUser(account);
  await repo.createUser({
    ...account,
    name: "Sam",
    email: "sam@example.test",
    passwordHash: "hash",
  });
  await repo.addAdminEmail("sam@example.test");

  expect(await repo.pendingInvites()).toEqual(["pat@example.test"]);

  await repo.updateUser(pat.id, { passwordHash: "hash" });
  expect(await repo.pendingInvites()).toEqual([]);
});
