import { afterEach, expect, test, vi } from "vitest";
import { memoryRepo } from "./memory";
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
