import { beforeEach, expect, test, vi } from "vitest";
import { repo, type Initiative } from "@/lib/data";
import { initialFormState } from "@/lib/forms";
import {
  contributeAction,
  offerAction,
  supportAction,
  toggleSaveAction,
} from "./initiatives";

const stripeMock = vi.hoisted(() => ({
  mode: "direct" as "direct" | "stripe",
  createCheckoutSession: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));
vi.mock("@/lib/auth", () => ({ getCurrentUser: async () => null }));
vi.mock("@/lib/stripe", () => ({
  stripeMode: () => stripeMock.mode,
  createCheckoutSession: stripeMock.createCheckoutSession,
}));

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};

const person = { name: "Pat Lee", email: "pat@example.test" };

let initiative: Initiative;

beforeEach(async () => {
  stripeMock.mode = "direct";
  initiative = await repo.createInitiative({
    id: crypto.randomUUID(),
    name: "Test Tool Library",
    type: "tool",
    stage: "interest",
    status: "published",
    city: "Victoria, BC",
    lat: null,
    lng: null,
    description: "",
    ownerId: null,
    proposer: person,
    supporters: 0,
    raisedCents: 0,
    featured: false,
    advancementRequested: false,
    flagged: false,
    createdAt: new Date(),
  });
});

test("support needs a postal code while names still count toward a stage", async () => {
  const result = await supportAction(
    initiative.id,
    initialFormState,
    form({ ...person, postalCode: "", consent: "on" }),
  );

  expect(result.status).toBe("error");
  expect(result.errors?.postalCode).toBeDefined();
  expect((await repo.getInitiative(initiative.id))!.supporters).toBe(0);
});

test("support counts the name and greets the first name", async () => {
  const result = await supportAction(
    initiative.id,
    initialFormState,
    form({ ...person, postalCode: "v8x2p6", consent: "on" }),
  );

  expect(result).toEqual({ status: "success", message: "Pat" });
  expect((await repo.getInitiative(initiative.id))!.supporters).toBe(1);
  expect((await repo.supportsFor(initiative.id))[0].postalCode).toBe("V8X 2P6");
});

test("support is refused for an initiative that is not published", async () => {
  await repo.updateInitiative(initiative.id, { status: "pending" });
  const result = await supportAction(
    initiative.id,
    initialFormState,
    form({ ...person, postalCode: "V8X 2P6", consent: "on" }),
  );

  expect(result.status).toBe("error");
  expect(await repo.supportsFor(initiative.id)).toEqual([]);
});

test("an offer without a note is saved with its default description", async () => {
  const result = await offerAction(
    initiative.id,
    initialFormState,
    form({ ...person, kind: "volunteer", note: "" }),
  );

  expect(result.status).toBe("success");
  expect((await repo.offersFor(initiative.id))[0]).toMatchObject({
    status: "pending",
    note: "Volunteer offer",
  });
});

test("a custom contribution amount wins over the preset and is recorded in cents", async () => {
  await expect(
    contributeAction(
      initiative.id,
      initialFormState,
      form({
        ...person,
        preset: "25",
        custom: "40",
        frequency: "monthly",
      }),
    ),
  ).rejects.toThrow(/^redirect:\/contribute\/confirmation\?ref=/);

  const [contribution] = await repo.contributionsFor(initiative.id);
  expect(contribution).toMatchObject({
    amountCents: 4000,
    frequency: "monthly",
  });
  expect((await repo.getInitiative(initiative.id))!.raisedCents).toBe(4000);
});

test("an out of range contribution is rejected", async () => {
  const result = await contributeAction(
    initiative.id,
    initialFormState,
    form({ ...person, preset: "", custom: "0", frequency: "once" }),
  );

  expect(result.errors?.custom).toBe(
    "Enter a whole dollar amount from 1 to 10,000",
  );
});

test("a failed Stripe checkout returns the friendly error and keeps the entries", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  stripeMock.mode = "stripe";
  stripeMock.createCheckoutSession.mockRejectedValue(new Error("stripe down"));

  const result = await contributeAction(
    initiative.id,
    initialFormState,
    form({ ...person, preset: "25", custom: "", frequency: "once" }),
  );

  expect(result).toMatchObject({
    status: "error",
    message: "Payment could not start. Please try again.",
  });
  expect(await repo.contributionsFor(initiative.id)).toEqual([]);
});

test("actions refuse an initiative id that is not a string", async () => {
  const bad = ["a", "b"] as unknown as string;

  for (const action of [supportAction, offerAction, contributeAction]) {
    const result = await action(bad, initialFormState, form(person));
    expect(result.status).toBe("error");
  }
  await expect(toggleSaveAction(bad)).resolves.toBeUndefined();
});

test("saving does nothing and does not redirect for a signed out visitor", async () => {
  await expect(toggleSaveAction(initiative.id)).resolves.toBeUndefined();
});

test("the same email adding its name twice counts once", async () => {
  for (const email of ["pat@example.test", "PAT@example.test"]) {
    const result = await supportAction(
      initiative.id,
      initialFormState,
      form({ name: "Pat Lee", email, postalCode: "V8X 2P6", consent: "on" }),
    );
    expect(result.status).toBe("success");
  }

  expect((await repo.getInitiative(initiative.id))!.supporters).toBe(1);
});
