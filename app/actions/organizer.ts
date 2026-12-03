"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwnedInitiative, requireUser } from "@/lib/auth";
import {
  createProposal,
  getThresholds,
  requestAdvancement,
} from "@/lib/data/admin";
import {
  editInitiative,
  initiativesOwnedBy,
  slugify,
  updatesFor,
  saveNeeds,
} from "@/lib/data/initiatives";
import { postUpdate } from "@/lib/data/participation";
import { promoteToOrganizer } from "@/lib/data/users";
import { advancement } from "@/lib/domain/stages";
import {
  blocked,
  parseForm,
  parseFormAsync,
  type FormState,
} from "@/lib/forms";
import { throttled } from "@/lib/throttle";
import {
  initiativeEditSchema,
  proposalSchema,
  updateSchema,
  needsSchema,
} from "@/lib/validation";

const MAX_PENDING_PROPOSALS = 3;
const UPDATE_INTERVAL_MS = 60 * 60 * 1000;

const manageHref = (id: string) => `/organizer/initiatives/${id}/manage`;

export async function proposeInitiativeAction(
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser(
    ["supporter", "organizer"],
    "/organizer/initiatives/new",
  );
  const parsed = await parseFormAsync(proposalSchema, formData);
  if (!parsed.ok) return parsed.state;
  if (await throttled("propose", user.email)) return blocked(parsed.values);
  const pending = (await initiativesOwnedBy(user.id)).filter(
    (i) => i.status === "pending",
  );
  if (pending.length >= MAX_PENDING_PROPOSALS) {
    return {
      status: "error",
      message: `You already have ${MAX_PENDING_PROPOSALS} proposals under review. Wait for a decision before proposing another.`,
      values: parsed.values,
    };
  }
  const initiative = await createProposal(
    { ...parsed.data, id: await slugify(parsed.data.name) },
    user,
  );
  await promoteToOrganizer(user);
  redirect(manageHref(initiative.id));
}

export async function editInitiativeAction(
  initiativeId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const { initiative } = await requireOwnedInitiative(initiativeId);
  const parsed = await parseFormAsync(initiativeEditSchema, formData);
  if (!parsed.ok) return parsed.state;
  const review = await editInitiative(initiative, parsed.data);
  revalidatePath("/", "layout");
  return {
    status: "success",
    message: review ? "Saved. SCIS staff will review your changes." : "Saved.",
    values: parsed.values,
  };
}

export async function postUpdateAction(
  initiativeId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const { initiative } = await requireOwnedInitiative(initiativeId);
  if (initiative.status !== "published") {
    return {
      status: "error",
      message: "Only a published initiative can post updates.",
    };
  }
  const parsed = parseForm(updateSchema, formData);
  if (!parsed.ok) return parsed.state;
  const recent = (await updatesFor(initiative.id)).some(
    (u) => Date.now() - u.createdAt.getTime() < UPDATE_INTERVAL_MS,
  );
  if (recent) {
    return {
      status: "error",
      message: "You can post one update per hour. Try again later.",
      values: parsed.values,
    };
  }
  await postUpdate(initiative, parsed.data.body);
  revalidatePath("/", "layout");
  return { status: "success", message: "Update posted.", values: {} };
}

export async function requestAdvancementAction(initiativeId: string) {
  const { initiative } = await requireOwnedInitiative(initiativeId);
  const eligible =
    initiative.status === "published" &&
    advancement(initiative, await getThresholds()).kind === "eligible";
  if (!eligible) return;
  await requestAdvancement(initiative);
  revalidatePath(manageHref(initiative.id));
}

const MAX_NEEDS = 8;
const MAX_NEED_LENGTH = 140;

export async function updateNeedsAction(
  initiativeId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const { initiative } = await requireOwnedInitiative(initiativeId);
  if (initiative.status !== "published") {
    return {
      status: "error",
      message: "Only a published initiative can list needs.",
    };
  }
  const parsed = parseForm(needsSchema, formData);
  if (!parsed.ok) return parsed.state;

  const needs = parsed.data.needs
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (needs.length > MAX_NEEDS) {
    return {
      status: "error",
      message: `List ${MAX_NEEDS} needs or fewer.`,
      values: parsed.values,
    };
  }
  if (needs.some((n) => n.length > MAX_NEED_LENGTH)) {
    return {
      status: "error",
      message: `Keep each need under ${MAX_NEED_LENGTH} characters.`,
      values: parsed.values,
    };
  }

  await saveNeeds(initiative, needs);
  revalidatePath("/", "layout");
  return {
    status: "success",
    message: "Saved. Your public page is updated.",
    values: parsed.values,
  };
}
