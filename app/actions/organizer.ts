"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwnedInitiative, requireUser } from "@/lib/auth";
import {
  createProposal,
  getThresholds,
  requestAdvancement,
} from "@/lib/data/admin";
import { editInitiative, slugify } from "@/lib/data/initiatives";
import { postUpdate } from "@/lib/data/participation";
import { promoteToOrganizer } from "@/lib/data/users";
import { advancement } from "@/lib/domain/stages";
import { parseForm, type FormState } from "@/lib/forms";
import {
  initiativeEditSchema,
  proposalSchema,
  updateSchema,
} from "@/lib/validation";

const manageHref = (id: string) => `/organizer/initiatives/${id}/manage`;

export async function proposeInitiativeAction(
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser(
    ["supporter", "organizer"],
    "/organizer/initiatives/new",
  );
  const parsed = parseForm(proposalSchema, formData);
  if (!parsed.ok) return parsed.state;
  await promoteToOrganizer(user);
  const initiative = await createProposal(
    { ...parsed.data, id: await slugify(parsed.data.name) },
    user,
  );
  redirect(manageHref(initiative.id));
}

export async function editInitiativeAction(
  initiativeId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const { initiative } = await requireOwnedInitiative(initiativeId);
  const parsed = parseForm(initiativeEditSchema, formData);
  if (!parsed.ok) return parsed.state;
  await editInitiative(initiative, parsed.data);
  revalidatePath("/", "layout");
  return { status: "success", message: "Saved.", values: parsed.values };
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
