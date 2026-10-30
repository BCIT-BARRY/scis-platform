import { expect, test, vi } from "vitest";
import {
  addResource,
  contributionReport,
  decideAdvancement,
  decideProposal,
  inviteStaff,
  pendingInvites,
  removeResource,
  saveThresholds,
  setInitiativeFlag,
  setSuspended,
  updateResource,
} from "./admin";
import { repo, type Initiative, type User } from "./index";

vi.mock("./index", async () => {
  const { memoryRepo } = await import("./memory");
  const { sampleDb } = await import("./seed");
  return { repo: memoryRepo(sampleDb()) };
});

const actor = (role: User["role"]) => ({ id: "u1", role }) as User;
const initiative = {} as Initiative;

const mutations = {
  saveThresholds: (a: User) => saveThresholds(a, { interest: 1, forming: 2 }),
  decideProposal: (a: User) => decideProposal(a, initiative, "approve"),
  decideAdvancement: (a: User) => decideAdvancement(a, initiative, "approve"),
  setInitiativeFlag: (a: User) =>
    setInitiativeFlag(a, initiative, "featured", true),
  setSuspended: (a: User) => setSuspended(a, actor("supporter"), true),
  addResource: (a: User) => addResource(a, {} as never),
  updateResource: (a: User) => updateResource(a, "r1", {} as never),
  removeResource: (a: User) => removeResource(a, "r1"),
  inviteStaff: (a: User) => inviteStaff(a, "new.staff@example.test", true),
};

test.each(Object.entries(mutations))(
  "%s rejects a non admin actor",
  async (_, run) => {
    for (const role of ["supporter", "organizer"] as const) {
      await expect(run(actor(role))).rejects.toThrow("Admin access required");
    }
  },
);

const admin = () => repo.usersByRole("admin").then(([first]) => first);
const resourceInput = {
  title: "Grant writing",
  type: "guide" as const,
  topic: "Funding" as const,
  description: "How to apply.",
  url: "",
};

test("an admin suspends and restores another user, and each action is audited", async () => {
  const [staff, jamie] = [
    await admin(),
    (await repo.allUsers()).find((u) => u.role === "supporter")!,
  ];

  await setSuspended(staff, jamie, true);
  expect((await repo.getUser(jamie.id))?.suspended).toBe(true);
  await setSuspended(staff, jamie, false);
  expect((await repo.getUser(jamie.id))?.suspended).toBe(false);

  const actions = (await repo.auditLog(10)).map((e) => e.action);
  expect(actions).toContain("Suspended user");
  expect(actions).toContain("Restored user");
});

test("an admin cannot suspend themselves", async () => {
  const staff = await admin();

  await expect(setSuspended(staff, staff, true)).rejects.toThrow(
    "Admins cannot suspend themselves",
  );
  expect((await repo.getUser(staff.id))?.suspended).toBe(false);
});

test("an admin adds, edits and removes a resource, and each action is audited", async () => {
  const staff = await admin();

  await addResource(staff, resourceInput);
  const added = (await repo.listResources({ q: "Grant writing" }))[0];
  await updateResource(staff, added.id, {
    ...resourceInput,
    title: "Grant basics",
  });
  expect((await repo.getResource(added.id))?.title).toBe("Grant basics");
  await removeResource(staff, added.id);
  expect(await repo.getResource(added.id)).toBeUndefined();

  const actions = (await repo.auditLog(10)).map((e) => e.action);
  expect(actions).toEqual(
    expect.arrayContaining([
      "Added resource",
      "Edited resource",
      "Removed resource",
    ]),
  );
});

test("updating a missing resource changes nothing and writes no audit entry", async () => {
  const before = (await repo.auditLog(50)).length;

  await updateResource(await admin(), "missing", resourceInput);

  expect((await repo.auditLog(50)).length).toBe(before);
});

test("inviting a new address lists it as pending and creates an account only when asked", async () => {
  const staff = await admin();

  expect(await inviteStaff(staff, "Local.Staff@Example.test", true)).toBe(
    "invited",
  );
  expect(await repo.findUserByEmail("local.staff@example.test")).toMatchObject({
    name: "local.staff",
    role: "admin",
    passwordHash: null,
  });
  expect(await pendingInvites()).toContain("local.staff@example.test");

  expect(await inviteStaff(staff, "remote.staff@example.test", false)).toBe(
    "invited",
  );
  expect(
    await repo.findUserByEmail("remote.staff@example.test"),
  ).toBeUndefined();
});

test("inviting an existing account makes it a Site Admin and repeats are safe", async () => {
  const staff = await admin();
  const jamie = (await repo.allUsers()).find((u) => u.role === "supporter")!;

  expect(await inviteStaff(staff, jamie.email, true)).toBe("existing");
  expect(await inviteStaff(staff, jamie.email, true)).toBe("existing");

  expect((await repo.getUser(jamie.id))?.role).toBe("admin");
  expect(
    (await repo.allUsers()).filter((u) => u.email === jamie.email),
  ).toHaveLength(1);
  expect(await pendingInvites()).not.toContain(jamie.email);
  expect(await repo.auditLog(1)).toMatchObject([
    { actorId: staff.id, action: "Invited staff", target: jamie.email },
  ]);
});

test("the contribution report totals each initiative", async () => {
  const report = await contributionReport();
  const makerspace = report.find(
    (r) => r.initiative.id === "westshore-makerspace",
  );

  expect(makerspace?.totalCents).toBe(14000);
  expect(makerspace?.contributions).toHaveLength(2);
});

test("an unconfirmed existing account is listed but not promoted yet", async () => {
  const staff = await admin();
  const jamie = await repo.createUser({
    name: "Unconfirmed Person",
    email: "unconfirmed.staff@example.test",
    role: "supporter",
    postalCode: "",
  });

  expect(await inviteStaff(staff, jamie.email, true, false)).toBe("existing");

  expect((await repo.getUser(jamie.id))?.role).toBe("supporter");
  expect(await pendingInvites()).toContain(jamie.email);
});
