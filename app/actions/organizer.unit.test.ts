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

const MockFetcher = () => {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue({
    json: async () => ({
      results: [
        {
          geometry: {
            location: {
              lat: 48.4284207,
              lng: -123.3656444,
            },
          },
        },
      ],
    }),
  } as Response);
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
  const fetchMock = MockFetcher();

  try {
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
  } finally {
    fetchMock.mockRestore();
  }
});

test("an invalid proposal creates nothing and keeps the role", async () => {
  const fetchMock = MockFetcher();

  try {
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
  } finally {
    fetchMock.mockRestore();
  }
});

test("an invalid city rejects the proposal", async () => {
  const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
    json: async () => ({
      results: [],
    }),
  } as Response);

  try {
    const result = await proposeInitiativeAction(
      initialFormState,
      form(proposal),
    );

    expect(result).toMatchObject({
      status: "error",
      errors: {
        city: "Please enter a valid Canadian City.",
      },
    });
  } finally {
    fetchMock.mockRestore();
  }
});

test("editing saves the details", async () => {
  const fetchMock = MockFetcher();

  try {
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
  } finally {
    fetchMock.mockRestore();
  }
});

test("a fourth pending proposal is refused and keeps the role", async () => {
  const fetchMock = MockFetcher();

  try {
    for (const name of ["One", "Two", "Three"]) {
      await expect(
        proposeInitiativeAction(initialFormState, form({ ...proposal, name })),
      ).rejects.toThrow("redirect:");
    }
    session.user = (await repo.getUser(session.user!.id))!;

    const state = await proposeInitiativeAction(
      initialFormState,
      form({ ...proposal, name: "Four" }),
    );

    expect(state.message).toContain("3 proposals under review");
    expect(await repo.initiativesOwnedBy(session.user.id)).toHaveLength(3);
  } finally {
    fetchMock.mockRestore();
  }
});

test("a proposal refused by the cap does not promote a supporter", async () => {
  for (const name of ["One", "Two", "Three"]) {
    await ownedInitiative({
      id: `${name}-${session.user!.id}`,
      status: "pending",
    });
  }
  const state = await proposeInitiativeAction(initialFormState, form(proposal));

  expect(state.status).toBe("error");
  expect((await repo.getUser(session.user!.id))?.role).toBe("supporter");
});

test("editing a published initiative keeps it live and flags it for staff", async () => {
  const fetchMock = MockFetcher();

  try {
    const admin = await repo.createUser({
      name: "Staff",
      email: `staff${crypto.randomUUID()}@example.test`,
      role: "admin",
      postalCode: "",
    });
    session.initiative = await ownedInitiative({});
    const state = await editInitiativeAction(
      session.initiative.id,
      initialFormState,
      form({ name: "Renamed", city: "Victoria, BC", description: "" }),
    );

    expect(state.message).toBe("Saved. SCIS staff will review your changes.");
    expect(await repo.getInitiative(session.initiative.id)).toMatchObject({
      status: "published",
      flagged: true,
    });
    expect(
      (await repo.notificationsFor(admin.id)).map((n) => n.text),
    ).toContain("Edited after publishing: Renamed.");
  } finally {
    fetchMock.mockRestore();
  }
});

test("editing a pending initiative or leaving the text alone is not flagged", async () => {
  const fetchMock = MockFetcher();

  try {
    session.initiative = await ownedInitiative({ status: "pending" });
    await editInitiativeAction(
      session.initiative.id,
      initialFormState,
      form({ name: "Renamed", city: "Sidney, BC", description: "" }),
    );
    expect((await repo.getInitiative(session.initiative.id))?.flagged).toBe(
      false,
    );

    session.initiative = await ownedInitiative({});
    const same = await editInitiativeAction(
      session.initiative.id,
      initialFormState,
      form({ name: "Owned Initiative", city: "Victoria, BC", description: "" }),
    );
    expect(same.message).toBe("Saved.");
    expect((await repo.getInitiative(session.initiative.id))?.flagged).toBe(
      false,
    );
  } finally {
    fetchMock.mockRestore();
  }
});

test("a second update within an hour is refused", async () => {
  session.initiative = await ownedInitiative({});
  const first = await postUpdateAction(
    session.initiative.id,
    initialFormState,
    form({ body: "First." }),
  );
  const second = await postUpdateAction(
    session.initiative.id,
    initialFormState,
    form({ body: "Second." }),
  );

  expect(first.status).toBe("success");
  expect(second.message).toBe(
    "You can post one update per hour. Try again later.",
  );
  expect(await repo.updatesFor(session.initiative.id)).toHaveLength(1);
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
