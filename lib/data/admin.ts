import { sendEmail } from "@/lib/email";
import { geocodeCity } from "@/lib/maps";
import { PROPOSAL_REVIEW_TIME } from "@/lib/domain/review";
import { nextStage, STAGE_LABEL, type Thresholds } from "@/lib/domain/stages";
import {
  repo,
  type Initiative,
  type Resource,
  type RequestLogFilters,
  type ResourceFilters,
  type User,
} from "./index";
import { contributionsFor, notify } from "./participation";

export type { ResourceFilters };

function assertAdmin(actor: User) {
  if (actor.role !== "admin") throw new Error("Admin access required");
}

export const audit = (actor: User, action: string, target: string) =>
  repo.addAudit({ actorId: actor.id, action, target });

export async function auditLog(limit = 20) {
  const entries = await repo.auditLog(limit);
  return Promise.all(
    entries.map(async (entry) => ({
      ...entry,
      actorName: entry.actorId
        ? ((await repo.getUser(entry.actorId))?.name ?? "Unknown")
        : "Unknown",
    })),
  );
}

export const getThresholds = () => repo.getThresholds();

export async function saveThresholds(actor: User, thresholds: Thresholds) {
  assertAdmin(actor);
  await repo.saveThresholds(thresholds);
  await audit(
    actor,
    "Changed stage thresholds",
    `Early Interest ${thresholds.interest}, Community Formation ${thresholds.forming}`,
  );
}

export const pendingProposals = () => repo.pendingProposals();
export const advancementRequests = () => repo.advancementRequests();

export async function notifyAdmins(text: string, href: string) {
  for (const admin of await repo.usersByRole("admin")) {
    await notify(admin.id, text, href);
    await sendEmail({
      to: admin.email,
      subject: text,
      eyebrow: "Admin alert",
      heading: text,
      text: "Review it and decide.",
      tone: "calm",
      category: "notice",
    });
  }
}

export async function createProposal(
  input: Pick<Initiative, "id" | "name" | "type" | "city" | "description">,
  owner: User,
) {
  const location = await geocodeCity(input.city);
  const initiative = await repo.createInitiative({
    ...input,
    stage: "interest",
    status: "pending",
    lat: location?.lat ?? null,
    lng: location?.lng ?? null,
    ownerId: owner.id,
    proposer: { name: owner.name, email: owner.email },
    supporters: 0,
    raisedCents: 0,
    featured: false,
    advancementRequested: false,
    flagged: false,
    createdAt: new Date(),
  });
  await notifyAdmins(`New proposal submitted: ${initiative.name}.`, "/admin");
  await sendEmail({
    to: owner.email,
    subject: `We received your proposal: ${initiative.name}`,
    eyebrow: "Proposal received",
    heading: "We got your proposal.",
    text: `Thank you for proposing ${initiative.name}. SCIS reviews every proposal and replies by email ${PROPOSAL_REVIEW_TIME}.`,
    category: "account",
    action: { label: "Open your dashboard", href: "/dashboard" },
  });
  return initiative;
}

export async function decideProposal(
  actor: User,
  initiative: Initiative,
  decision: "approve" | "reject",
  reason?: string,
) {
  assertAdmin(actor);
  const note = reason ? ` Reason from the SCIS team: ${reason}` : "";
  await repo.updateInitiative(initiative.id, {
    status: decision === "approve" ? "published" : "rejected",
  });
  await audit(
    actor,
    decision === "approve" ? "Approved proposal" : "Rejected proposal",
    initiative.name,
  );
  const text =
    decision === "approve"
      ? `${initiative.name} is live at Early Interest. Share it to start gathering names.`
      : [
          `SCIS reviewed ${initiative.name} and is not publishing it yet.`,
          reason && `Reason from the SCIS team: ${reason}`,
        ]
          .filter(Boolean)
          .join("\n");
  console.log(JSON.stringify(text));
  await notify(initiative.ownerId, text, "/organizer");
  const approved = decision === "approve";
  await sendEmail({
    to: initiative.proposer.email,
    subject: approved
      ? `${initiative.name} is live`
      : `An update on ${initiative.name}`,
    eyebrow: "Proposal decision",
    heading: approved
      ? "Your initiative is live."
      : "A decision on your proposal.",
    text: approved
      ? `${initiative.name} is now live at Early Interest. Share it with neighbours to start gathering names.`
      : `SCIS reviewed ${initiative.name} and is not publishing it yet. Reply to this email and we will talk through next steps.`,
    category: "notice",
    ...(approved
      ? {
          action: {
            label: "View initiative",
            href: `/initiatives/${initiative.id}`,
          },
        }
      : {}),
    ...(!approved && reason
      ? { details: [{ label: "Reason", value: reason }] }
      : {}),
  });
}

export async function requestAdvancement(initiative: Initiative) {
  await repo.updateInitiative(initiative.id, { advancementRequested: true });
  await notifyAdmins(
    `Stage advancement requested: ${initiative.name}.`,
    "/admin",
  );
}

export async function decideAdvancement(
  actor: User,
  initiative: Initiative,
  decision: "approve" | "decline",
) {
  assertAdmin(actor);
  const next = nextStage(initiative.stage);
  const approved = decision === "approve" && next;
  await repo.updateInitiative(initiative.id, {
    advancementRequested: false,
    ...(approved ? { stage: next } : {}),
  });
  await audit(
    actor,
    approved
      ? `Approved advancement to ${STAGE_LABEL[next]}`
      : "Declined advancement",
    initiative.name,
  );
  const text = approved
    ? `${initiative.name} advanced to ${STAGE_LABEL[next]}. Congratulations!`
    : `SCIS reviewed ${initiative.name} and has follow up questions before advancement.`;
  await notify(initiative.ownerId, text, "/organizer");
  await sendEmail({
    to: initiative.proposer.email,
    subject: approved
      ? `${initiative.name} moved up a stage`
      : `An update on ${initiative.name}`,
    eyebrow: "Stage review",
    heading: approved
      ? `${initiative.name} advanced to ${STAGE_LABEL[next]}.`
      : "A few questions before the next stage.",
    text: approved
      ? "Congratulations, and thank you for the work behind it."
      : `SCIS reviewed ${initiative.name} and has follow up questions before advancement. Reply to this email and we will share them.`,
    category: "notice",
    ...(approved
      ? {
          action: {
            label: "View initiative",
            href: `/initiatives/${initiative.id}`,
          },
        }
      : {}),
  });
}

export async function setInitiativeFlag(
  actor: User,
  initiative: Initiative,
  flag: "featured" | "archived" | "flagged",
  on: boolean,
) {
  assertAdmin(actor);
  await repo.updateInitiative(
    initiative.id,
    flag === "archived"
      ? { status: on ? "archived" : "published" }
      : { [flag]: on },
  );
  await audit(actor, `${on ? "Set" : "Cleared"} ${flag}`, initiative.name);
}

export const allInitiatives = () => repo.allInitiatives();
export const allUsers = () => repo.allUsers();

export async function requestLog(filters: RequestLogFilters) {
  const [entries, users] = await Promise.all([
    repo.listRequestLog(filters, 200),
    repo.allUsers(),
  ]);
  const emails = new Map(users.map((u) => [u.id, u.email]));
  return entries.map((entry) => ({
    ...entry,
    email: (entry.userId && emails.get(entry.userId)) || null,
  }));
}

export async function setSuspended(
  actor: User,
  target: User,
  suspended: boolean,
) {
  assertAdmin(actor);
  if (actor.id === target.id)
    throw new Error("Admins cannot suspend themselves");
  await repo.setUserAccess(target.id, { suspended });
  await audit(
    actor,
    suspended ? "Suspended user" : "Restored user",
    target.email,
  );
}

export const pendingInvites = () => repo.pendingInvites();

export async function inviteStaff(
  actor: User,
  email: string,
  createAccount: boolean,
  confirmed = true,
) {
  assertAdmin(actor);
  const address = email.toLowerCase();
  await repo.addAdminEmail(address);
  const existing = await repo.findUserByEmail(address);
  if (existing) {
    // An unconfirmed account could belong to a stranger who signed up with a staff address; the trigger promotes it only once the email is confirmed.
    if (confirmed) await repo.setUserAccess(existing.id, { role: "admin" });
  } else if (createAccount) {
    await repo.createUser({
      name: address.split("@")[0],
      email: address,
      role: "admin",
      postalCode: "",
    });
  }
  await audit(actor, "Invited staff", address);
  return existing ? "existing" : "invited";
}

export async function platformStats() {
  const published = await repo.listInitiatives();
  return {
    proposals: (await repo.pendingProposals()).length,
    advancements: (await repo.advancementRequests()).length,
    live: published.length,
    raisedCents: published.reduce((sum, i) => sum + i.raisedCents, 0),
  };
}

export const listResources = (filters: ResourceFilters = {}) =>
  repo.listResources(filters);

export async function addResource(
  actor: User,
  input: Omit<Resource, "id" | "createdAt">,
) {
  assertAdmin(actor);
  await repo.addResource(input);
  await audit(actor, "Added resource", input.title);
}

export async function updateResource(
  actor: User,
  resourceId: string,
  input: Omit<Resource, "id" | "createdAt">,
) {
  assertAdmin(actor);
  if (!(await repo.getResource(resourceId))) return;
  await repo.updateResource(resourceId, input);
  await audit(actor, "Edited resource", input.title);
}

export async function removeResource(actor: User, resourceId: string) {
  assertAdmin(actor);
  const resource = await repo.getResource(resourceId);
  if (!resource) return;
  await repo.removeResource(resourceId);
  await audit(actor, "Removed resource", resource.title);
}

export async function contributionReport() {
  const initiatives = await repo.allInitiatives();
  const groups = await Promise.all(
    initiatives.map(async (initiative) => ({
      initiative,
      contributions: await contributionsFor(initiative.id),
    })),
  );
  return groups.map(({ initiative, contributions }) => ({
    initiative,
    contributions,
    totalCents: contributions.reduce((sum, c) => sum + c.amountCents, 0),
  }));
}
