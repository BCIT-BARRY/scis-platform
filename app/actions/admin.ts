"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import {
  decideAdvancement,
  decideProposal,
  saveThresholds,
} from "@/lib/data/admin";
import { getInitiative } from "@/lib/data/initiatives";
import { nextStage } from "@/lib/domain/stages";
import { parseForm, type FormState } from "@/lib/forms";
import { thresholdsSchema } from "@/lib/validation";

const reviewSchema = z.object({
  id: z.string().min(1).max(120),
  decision: z.enum(["approve", "reject", "advance", "decline"]),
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
      await decideProposal(actor, initiative, decision);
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
