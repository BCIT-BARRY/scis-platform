import { beforeEach, expect, test, vi } from "vitest";
import { repo, type Initiative, type User } from "@/lib/data";
import { initialFormState } from "@/lib/forms";
import {
  editInitiativeAction,
  postUpdateAction,
  proposeInitiativeAction,
  requestAdvancementAction,
} from "./organizer";

const session = vi.hoisted(() => ({
  user: null as User | null,
  initiative: null as Initiative | null,
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));
vi.mock("@/lib/auth", () => ({
  requireUser: async () => session.user,
  requireOwnedInitiative: async () => ({
    user: session.user,
    initiative: session.initiative,
  }),
}));

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};

const proposal = {
  name: "Oak Bay Tool Share",
  type: "tool",
  city: "Victoria, BC",
  description: "Borrow tools.",
};

async function ownedInitiative(fields: Partial<Initiative>) {
  return repo.createInitiative({
    id: crypto.randomUUID(),
    name: "Owned Initiative",
    type: "tool",
    stage: "interest",
    status: "published",
    city: "Victoria, BC",
    lat: null,
    lng: null,
    description: "",
    ownerId: session.user!.id,
    proposer: { name: session.user!.name, email: session.user!.email },
    supporters: 0,
    raisedCents: 0,
    featured: false,
    advancementRequested: false,
    flagged: false,
    createdAt: new Date(),
    ...fields,
  });
}

beforeEach(async () => {
  session.user = await repo.createUser({
    name: "Pat Lee",
    email: `pat${crypto.randomUUID()}@example.test`,
    role: "supporter",
    postalCode: "",
  });
});

test("a proposal becomes a pending initiative and promotes a supporter", async () => {
  await expect(
    proposeInitiativeAction(initialFormState, form(proposal)),
  ).rejects.toThrow(
    "redirect:/organizer/initiatives/oak-bay-tool-share/manage",
  );

  const [created] = await repo.initiativesOwnedBy(session.user!.id);
  expect(created).toMatchObject({
    id: "oak-bay-tool-share",
    status: "pending",
    stage: "interest",
    city: "Victoria, BC",
  });
  expect((await repo.getUser(session.user!.id))?.role).toBe("organizer");
});

test("an invalid proposal creates nothing and keeps the role", async () => {
  const state = await proposeInitiativeAction(
    initialFormState,
    form({ ...proposal, name: " ", type: "" }),
  );

  expect(state.errors).toMatchObject({
    name: "Please give your initiative a name",
    type: "Please choose a type",
  });
  expect(await repo.initiativesOwnedBy(session.user!.id)).toEqual([]);
  expect((await repo.getUser(session.user!.id))?.role).toBe("supporter");
});

test("editing saves the details", async () => {
  session.initiative = await ownedInitiative({});
  const state = await editInitiativeAction(
    session.initiative.id,
    initialFormState,
    form({ name: "Renamed", city: "Sidney, BC", description: "New text." }),
  );

  expect(state.status).toBe("success");
  expect(await repo.getInitiative(session.initiative.id)).toMatchObject({
    name: "Renamed",
    city: "Sidney, BC",
    description: "New text.",
  });
});

test("a published initiative posts an update", async () => {
  session.initiative = await ownedInitiative({});
  const state = await postUpdateAction(
    session.initiative.id,
    initialFormState,
    form({ body: "We found a space." }),
  );

  expect(state.status).toBe("success");
  expect(
    (await repo.updatesFor(session.initiative.id)).map((u) => u.body),
  ).toEqual(["We found a space."]);
});

test("an unpublished initiative cannot post an update", async () => {
  session.initiative = await ownedInitiative({ status: "pending" });
  const state = await postUpdateAction(
    session.initiative.id,
    initialFormState,
    form({ body: "Hello." }),
  );

  expect(state.status).toBe("error");
  expect(await repo.updatesFor(session.initiative.id)).toEqual([]);
});

test("an empty update is rejected", async () => {
  session.initiative = await ownedInitiative({});
  const state = await postUpdateAction(
    session.initiative.id,
    initialFormState,
    form({ body: "  " }),
  );

  expect(state.errors?.body).toBe("Write an update first");
});

test("advancement is requested only at the supporter goal", async () => {
  session.initiative = await ownedInitiative({ supporters: 49 });
  await requestAdvancementAction(session.initiative.id);
  expect(
    (await repo.getInitiative(session.initiative.id))?.advancementRequested,
  ).toBe(false);

  session.initiative = await ownedInitiative({ supporters: 50 });
  await requestAdvancementAction(session.initiative.id);
  expect(
    (await repo.getInitiative(session.initiative.id))?.advancementRequested,
  ).toBe(true);
});
