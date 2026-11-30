import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { repo, type Initiative, type User } from "@/lib/data";
import { initialFormState } from "@/lib/forms";
import {
  inviteStaffAction,
  reviewInitiativeAction,
  saveThresholdsAction,
} from "./admin";

const session = vi.hoisted(() => ({ role: "admin" as User["role"] }));
const supabase = vi.hoisted(() => ({
  mode: "local" as "local" | "supabase",
  inviteUserByEmail: vi.fn(),
  getUserById: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/supabase", () => ({
  authMode: () => supabase.mode,
  supabaseAdmin: () => ({
    auth: {
      admin: {
        inviteUserByEmail: supabase.inviteUserByEmail,
        getUserById: supabase.getUserById,
      },
    },
  }),
}));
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

const review = (id: string, decision: string, reason?: string) =>
  reviewInitiativeAction(form({ id, decision, ...(reason ? { reason } : {}) }));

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

const invite = (email: string) =>
  inviteStaffAction(initialFormState, form({ email }));

const inviteeEmail = () => `invitee-${++counter}@Example.test`;

afterEach(() => vi.restoreAllMocks());

beforeEach(async () => {
  session.role = "admin";
  supabase.mode = "local";
  supabase.inviteUserByEmail.mockReset().mockResolvedValue({ error: null });
  supabase.getUserById.mockReset().mockResolvedValue({
    data: { user: { email_confirmed_at: "2026-10-30" } },
  });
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
  await review(proposal.id, "reject", "Not a fit for the platform yet.");

  expect((await repo.getInitiative(proposal.id))?.status).toBe("rejected");
  expect(await lastAudit()).toMatchObject({
    actorId: staff.id,
    action: "Rejected proposal",
    target: proposal.name,
  });
});

test("reject without a reason leaves the proposal pending", async () => {
  const proposal = await make({});
  const before = (await repo.auditLog(100)).length;

  await review(proposal.id, "reject");
  await review(proposal.id, "reject", "   ");

  expect((await repo.getInitiative(proposal.id))?.status).toBe("pending");
  expect((await repo.auditLog(100)).length).toBe(before);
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
    action: "Approved advancement to Community Formation",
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
    await expect(invite("blocked@example.test")).rejects.toThrow("not-found");

    expect((await repo.getInitiative(proposal.id))?.status).toBe("pending");
    expect(await repo.findUserByEmail("blocked@example.test")).toBeUndefined();
    expect(supabase.inviteUserByEmail).not.toHaveBeenCalled();
    expect((await repo.auditLog(100)).length).toBe(before);
  },
);

test("local invite creates a Site Admin without a password, pending and audited", async () => {
  const email = inviteeEmail();
  const result = await invite(email);

  expect(result).toMatchObject({
    status: "success",
    message: `Invite sent to ${email.toLowerCase()}.`,
  });
  expect(await repo.findUserByEmail(email)).toMatchObject({
    role: "admin",
    passwordHash: null,
  });
  expect(await repo.pendingInvites()).toContain(email.toLowerCase());
  expect(await lastAudit()).toMatchObject({
    actorId: staff.id,
    action: "Invited staff",
    target: email.toLowerCase(),
  });
  expect(supabase.inviteUserByEmail).not.toHaveBeenCalled();
});

test.each(["", "not an email", "a@b", `${"x".repeat(250)}@example.test`])(
  "invite rejects %j and records nothing",
  async (email) => {
    const before = (await repo.auditLog(100)).length;
    const result = await invite(email);

    expect(result.status).toBe("error");
    expect(result.errors?.email).toBeDefined();
    expect((await repo.auditLog(100)).length).toBe(before);
    expect(supabase.inviteUserByEmail).not.toHaveBeenCalled();
  },
);

test("supabase invite emails a new address through the admin API", async () => {
  supabase.mode = "supabase";
  const email = inviteeEmail();
  const result = await invite(`  ${email}  `);

  expect(result).toMatchObject({
    status: "success",
    message: `Invite sent to ${email.toLowerCase()}.`,
  });
  expect(supabase.inviteUserByEmail).toHaveBeenCalledWith(email.toLowerCase(), {
    redirectTo:
      "http://localhost:3000/auth/callback?next=/reset-password/update",
  });
  expect(await repo.findUserByEmail(email)).toBeUndefined();
  // Supabase creates the profile as a supporter; the allowlist makes it admin on confirm.
  await repo.createUser({
    name: "Invitee",
    email,
    role: "supporter",
    postalCode: "",
  });
  expect(await repo.pendingInvites()).toContain(email.toLowerCase());
  expect(await lastAudit()).toMatchObject({
    action: "Invited staff",
    target: email.toLowerCase(),
  });
});

test.each(["local", "supabase"] as const)(
  "%s invite promotes an existing account without sending an email",
  async (mode) => {
    supabase.mode = mode;
    const email = inviteeEmail();
    const member = await repo.createUser({
      name: "Existing Member",
      email,
      role: "organizer",
      postalCode: "V8X 2P6",
      passwordHash: "hash",
    });

    const result = await invite(email);

    expect(result).toMatchObject({
      status: "success",
      message: "Already has an account. Now a Site Admin.",
    });
    expect((await repo.getUser(member.id))?.role).toBe("admin");
    expect(supabase.inviteUserByEmail).not.toHaveBeenCalled();
    expect(await lastAudit()).toMatchObject({
      action: "Invited staff",
      target: email.toLowerCase(),
    });
  },
);

test("supabase invite treats an already registered address as existing", async () => {
  supabase.mode = "supabase";
  supabase.inviteUserByEmail.mockResolvedValue({
    error: { code: "email_exists", status: 422 },
  });
  const result = await invite(inviteeEmail());

  expect(result.status).toBe("success");
});

test("a failed supabase invite shows an error and records nothing", async () => {
  supabase.mode = "supabase";
  supabase.inviteUserByEmail.mockResolvedValue({
    error: { code: "over_email_send_rate_limit", status: 429 },
  });
  vi.spyOn(console, "error").mockImplementation(() => {});
  const email = inviteeEmail();
  const before = (await repo.auditLog(100)).length;

  const result = await invite(email);

  expect(result).toMatchObject({
    status: "error",
    message: "We could not send the invite. Try again in a minute.",
    values: { email },
  });
  expect((await repo.auditLog(100)).length).toBe(before);
  await repo.createUser({
    name: "Late signup",
    email,
    role: "supporter",
    postalCode: "",
  });
  expect(await repo.pendingInvites()).not.toContain(email.toLowerCase());
});

test("supabase invite of an unconfirmed account does not promote it yet", async () => {
  supabase.mode = "supabase";
  const jamie = (await repo.allUsers()).find((u) => u.role === "supporter")!;
  supabase.getUserById.mockResolvedValue({
    data: { user: { email_confirmed_at: null } },
  });

  const result = await invite(jamie.email);

  expect(result).toMatchObject({
    status: "success",
    message:
      "Already signed up. Becomes a Site Admin once the email is confirmed.",
  });
  expect((await repo.getUser(jamie.id))?.role).toBe("supporter");
  expect(supabase.inviteUserByEmail).not.toHaveBeenCalled();
});

test("supabase invite of a confirmed account promotes it", async () => {
  supabase.mode = "supabase";
  const jamie = (await repo.allUsers()).find((u) => u.role === "supporter")!;
  supabase.getUserById.mockResolvedValue({
    data: { user: { email_confirmed_at: "2026-10-30T00:00:00Z" } },
  });

  const result = await invite(jamie.email);

  expect(result.message).toBe("Already has an account. Now a Site Admin.");
  expect((await repo.getUser(jamie.id))?.role).toBe("admin");
});
