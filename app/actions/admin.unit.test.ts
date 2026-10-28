import { beforeEach, expect, test, vi } from "vitest";
import { repo, type Initiative, type User } from "@/lib/data";
import { initialFormState } from "@/lib/forms";
import { reviewInitiativeAction, saveThresholdsAction } from "./admin";

const session = vi.hoisted(() => ({ role: "admin" as User["role"] }));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth", async () => {
  const { repo } = await import("@/lib/data");
  return {
    requireAdmin: async () => {
      const user = await repo.findUserByEmail("staff.actions@example.org");
      if (!user || user.role !== session.role) throw new Error("not-found");
      return user;
    },
  };
});

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};

const review = (id: string, decision: string) =>
  reviewInitiativeAction(form({ id, decision }));

let staff: User;
let counter = 0;

const make = (patch: Partial<Initiative>) =>
  repo.createInitiative({
    id: `admin-action-${++counter}`,
    name: `Admin action ${counter}`,
    type: "tool",
    stage: "interest",
    status: "pending",
    city: "Victoria, BC",
    lat: null,
    lng: null,
    description: "Sample",
    ownerId: null,
    proposer: { name: "Pat Lee", email: "pat@example.test" },
    supporters: 0,
    raisedCents: 0,
    featured: false,
    advancementRequested: false,
    flagged: false,
    createdAt: new Date(),
    ...patch,
  });

const lastAudit = async () => (await repo.auditLog(1))[0];

beforeEach(async () => {
  session.role = "admin";
  staff =
    (await repo.findUserByEmail("staff.actions@example.org")) ??
    (await repo.createUser({
      name: "Staff Member",
      email: "staff.actions@example.org",
      role: "supporter",
      postalCode: "",
    }));
  await repo.setUserAccess(staff.id, { role: "admin" });
});

test("approve publishes the proposal and writes the audit log", async () => {
  const proposal = await make({});
  await review(proposal.id, "approve");

  expect((await repo.getInitiative(proposal.id))?.status).toBe("published");
  expect(await lastAudit()).toMatchObject({
    actorId: staff.id,
    action: "Approved proposal",
    target: proposal.name,
  });
});

test("reject marks the proposal rejected and writes the audit log", async () => {
  const proposal = await make({});
  await review(proposal.id, "reject");

  expect((await repo.getInitiative(proposal.id))?.status).toBe("rejected");
  expect(await lastAudit()).toMatchObject({
    actorId: staff.id,
    action: "Rejected proposal",
    target: proposal.name,
  });
});

test("advance moves the stage up and writes the audit log", async () => {
  const request = await make({
    status: "published",
    advancementRequested: true,
  });
  await review(request.id, "advance");

  expect(await repo.getInitiative(request.id)).toMatchObject({
    stage: "forming",
    advancementRequested: false,
  });
  expect(await lastAudit()).toMatchObject({
    actorId: staff.id,
    action: "Approved advancement to Forming",
    target: request.name,
  });
});

test("decline keeps the stage and writes the audit log", async () => {
  const request = await make({
    status: "published",
    advancementRequested: true,
  });
  await review(request.id, "decline");

  expect(await repo.getInitiative(request.id)).toMatchObject({
    stage: "interest",
    advancementRequested: false,
  });
  expect((await lastAudit()).action).toBe("Declined advancement");
});

test("a repeated or mismatched decision writes nothing", async () => {
  const proposal = await make({});
  const published = await make({ status: "published" });
  const topStage = await make({
    status: "published",
    stage: "active",
    advancementRequested: true,
  });
  await review(proposal.id, "approve");
  const before = (await repo.auditLog(100)).length;

  await review(proposal.id, "reject");
  await review(published.id, "advance");
  await review(published.id, "approve");
  await review(topStage.id, "advance");
  await review("missing", "approve");
  await review(proposal.id, "delete");

  expect((await repo.auditLog(100)).length).toBe(before);
  expect((await repo.getInitiative(proposal.id))?.status).toBe("published");
  expect((await repo.getInitiative(topStage.id))?.stage).toBe("active");
});

test("saving thresholds stores them and writes the audit log", async () => {
  const result = await saveThresholdsAction(
    initialFormState,
    form({ interest: "40", forming: "250" }),
  );

  expect(result.status).toBe("success");
  expect(await repo.getThresholds()).toEqual({ interest: 40, forming: 250 });
  expect(await lastAudit()).toMatchObject({
    actorId: staff.id,
    action: "Changed stage thresholds",
  });
});

test.each(["", "0", "-5", "1.5", "abc", "1000000"])(
  "thresholds reject %j",
  async (value) => {
    const before = await repo.getThresholds();
    const result = await saveThresholdsAction(
      initialFormState,
      form({ interest: value, forming: "300" }),
    );

    expect(result.status).toBe("error");
    expect(result.errors?.interest).toBeDefined();
    expect(await repo.getThresholds()).toEqual(before);
  },
);

test.each(["supporter", "organizer"] as const)(
  "a %s cannot run any admin action",
  async (role) => {
    const proposal = await make({});
    session.role = role;
    const before = (await repo.auditLog(100)).length;

    await expect(review(proposal.id, "approve")).rejects.toThrow("not-found");
    await expect(
      saveThresholdsAction(
        initialFormState,
        form({ interest: "1", forming: "2" }),
      ),
    ).rejects.toThrow("not-found");

    expect((await repo.getInitiative(proposal.id))?.status).toBe("pending");
    expect((await repo.auditLog(100)).length).toBe(before);
  },
);
