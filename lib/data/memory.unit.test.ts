import { expect, test } from "vitest";
import { memoryRepo } from "./memory";
import { sampleDb } from "./seed";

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
