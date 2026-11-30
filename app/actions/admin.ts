"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import {
  addResource,
  decideAdvancement,
  decideProposal,
  inviteStaff,
  removeResource,
  saveThresholds,
  setInitiativeFlag,
  setSuspended,
  updateResource,
} from "@/lib/data/admin";
import { getInitiative } from "@/lib/data/initiatives";
import { findUserByEmail, getUser } from "@/lib/data/users";
import { nextStage } from "@/lib/domain/stages";
import { blocked, parseForm, type FormState } from "@/lib/forms";
import { throttled } from "@/lib/throttle";
import { siteUrl } from "@/lib/site";
import { authMode, supabaseAdmin } from "@/lib/supabase";
import {
  inviteStaffSchema,
  resourceSchema,
  thresholdsSchema,
} from "@/lib/validation";

const reviewSchema = z
  .object({
    id: z.string().min(1).max(120),
    decision: z.enum(["approve", "reject", "advance", "decline"]),
    reason: z.string().trim().max(1000).optional(),
  })
  .refine((d) => d.decision !== "reject" || !!d.reason, {
    message: "A reason is required when rejecting",
    path: ["reason"],
  });

export async function reviewInitiativeAction(formData: FormData) {
  const actor = await requireAdmin();
  const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  const initiative = await getInitiative(parsed.data.id);
  if (!initiative) return;
  const { decision } = parsed.data;

  if (decision === "approve" || decision === "reject") {
    if (initiative.status === "pending") {
      await decideProposal(actor, initiative, decision, parsed.data.reason);
    }
  } else if (initiative.status === "published") {
    if (
      initiative.advancementRequested &&
      (decision === "decline" || nextStage(initiative.stage))
    ) {
      await decideAdvancement(
        actor,
        initiative,
        decision === "advance" ? "approve" : "decline",
      );
    }
  }
  revalidatePath("/", "layout");
}

export async function saveThresholdsAction(
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireAdmin();
  const parsed = parseForm(thresholdsSchema, formData);
  if (!parsed.ok) return parsed.state;
  await saveThresholds(actor, parsed.data);
  revalidatePath("/", "layout");
  return { status: "success", message: "Saved.", values: parsed.values };
}

const suspendSchema = z.object({
  id: z.string().min(1),
  suspended: z.enum(["true", "false"]),
});

export async function setSuspendedAction(formData: FormData) {
  const actor = await requireAdmin();
  const parsed = suspendSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success || parsed.data.id === actor.id) return;
  const target = await getUser(parsed.data.id);
  if (!target) return;
  await setSuspended(actor, target, parsed.data.suspended === "true");
  revalidatePath("/admin/users");
}

const flagSchema = z.object({
  id: z.string().min(1),
  flag: z.enum(["featured", "archived", "flagged"]),
  on: z.enum(["true", "false"]),
});

export async function setInitiativeFlagAction(formData: FormData) {
  const actor = await requireAdmin();
  const parsed = flagSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  const initiative = await getInitiative(parsed.data.id);
  if (!initiative) return;
  await setInitiativeFlag(
    actor,
    initiative,
    parsed.data.flag,
    parsed.data.on === "true",
  );
  revalidatePath("/", "layout");
}

export async function saveResourceAction(
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireAdmin();
  const parsed = parseForm(resourceSchema, formData);
  if (!parsed.ok) return parsed.state;
  const id = formData.get("id");
  if (typeof id === "string" && id) {
    await updateResource(actor, id, parsed.data);
  } else {
    await addResource(actor, parsed.data);
  }
  revalidatePath("/", "layout");
  return { status: "success", message: "Saved.", values: parsed.values };
}

export async function removeResourceAction(formData: FormData) {
  const actor = await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return;
  await removeResource(actor, id);
  revalidatePath("/", "layout");
}

export async function inviteStaffAction(
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireAdmin();
  const parsed = parseForm(inviteStaffSchema, formData);
  if (!parsed.ok) return parsed.state;
  const { email } = parsed.data;
  if (await throttled("invite", email)) return blocked(parsed.values);
  const local = authMode() === "local";
  const existing = await findUserByEmail(email);
  let confirmed = local;

  if (!local && !existing) {
    const { error } = await supabaseAdmin().auth.admin.inviteUserByEmail(
      email,
      { redirectTo: `${siteUrl()}/auth/callback?next=/reset-password/update` },
    );
    if (error && error.code !== "email_exists") {
      console.error(`Staff invite failed: ${error.code ?? error.status}`);
      return {
        status: "error",
        message: "We could not send the invite. Try again in a minute.",
        values: parsed.values,
      };
    }
  }
  if (!local && existing) {
    const { data } = await supabaseAdmin().auth.admin.getUserById(existing.id);
    confirmed = Boolean(data.user?.email_confirmed_at);
  }

  const outcome = await inviteStaff(actor, email, local, confirmed);
  revalidatePath("/admin/users");
  return {
    status: "success",
    message:
      outcome === "existing"
        ? confirmed
          ? "Already has an account. Now a Site Admin."
          : "Already signed up. Becomes a Site Admin once the email is confirmed."
        : `Invite sent to ${email}.`,
    values: { email: "" },
  };
}
