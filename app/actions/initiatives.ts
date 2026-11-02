"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getThresholds } from "@/lib/data/admin";
import { getPublicInitiative } from "@/lib/data/initiatives";
import {
  addOffer,
  addSupport,
  recordContribution,
} from "@/lib/data/participation";
import { toggleSaved } from "@/lib/data/users";
import { supporterGoal } from "@/lib/domain/stages";
import { firstName } from "@/lib/format";
import { blocked, parseForm, type FormState } from "@/lib/forms";
import { createCheckoutSession, stripeMode } from "@/lib/stripe";
import { throttled } from "@/lib/throttle";
import {
  contributionSchema,
  offerSchema,
  supportSchema,
} from "@/lib/validation";

const notFoundState: FormState = {
  status: "error",
  message: "This initiative is no longer accepting support.",
};

export async function supportAction(
  initiativeId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  if (typeof initiativeId !== "string") return notFoundState;
  const initiative = await getPublicInitiative(initiativeId);
  if (!initiative) return notFoundState;
  const counting =
    supporterGoal(initiative.stage, await getThresholds()) !== null;
  const parsed = parseForm(supportSchema(counting), formData);
  if (!parsed.ok) return parsed.state;
  if (await throttled("support", parsed.data.email)) {
    return blocked(parsed.values);
  }
  const user = await getCurrentUser();
  await addSupport(initiative, parsed.data, user?.id ?? null);
  revalidatePath(`/initiatives/${initiative.id}`);
  return { status: "success", message: firstName(parsed.data.name) };
}

export async function offerAction(
  initiativeId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  if (typeof initiativeId !== "string") return notFoundState;
  const initiative = await getPublicInitiative(initiativeId);
  if (!initiative) return notFoundState;
  const parsed = parseForm(offerSchema, formData);
  if (!parsed.ok) return parsed.state;
  if (await throttled("offer", parsed.data.email)) {
    return blocked(parsed.values);
  }
  const user = await getCurrentUser();
  await addOffer(initiative, parsed.data, user?.id ?? null);
  return { status: "success", message: firstName(parsed.data.name) };
}

export async function contributeAction(
  initiativeId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  if (typeof initiativeId !== "string") return notFoundState;
  const initiative = await getPublicInitiative(initiativeId);
  if (!initiative) return notFoundState;
  const parsed = parseForm(contributionSchema, formData);
  if (!parsed.ok) return parsed.state;
  if (await throttled("contribute", parsed.data.email)) {
    return blocked(parsed.values);
  }
  const user = await getCurrentUser();
  const amountCents = parsed.data.amount * 100;

  if (stripeMode() === "stripe") {
    const url = await createCheckoutSession({
      initiativeId: initiative.id,
      initiativeName: initiative.name,
      amountCents,
      frequency: parsed.data.frequency,
      name: parsed.data.name,
      email: parsed.data.email,
      userId: user?.id ?? null,
    })
      .then((session) => session.url)
      .catch((error: unknown) => {
        console.error("Stripe checkout could not start", error);
        return null;
      });
    if (!url) {
      return {
        status: "error",
        message: "Payment could not start. Please try again.",
        values: parsed.values,
      };
    }
    redirect(url);
  }

  // Stripe not configured: record the pledge directly with no charge.
  const contribution = await recordContribution(initiative, {
    userId: user?.id ?? null,
    name: parsed.data.name,
    email: parsed.data.email,
    amountCents,
    frequency: parsed.data.frequency,
    stripeSessionId: null,
    stripeInvoiceId: null,
    stripeSubscriptionId: null,
  });
  revalidatePath(`/initiatives/${initiative.id}`);
  redirect(`/contribute/confirmation?ref=${contribution.id}`);
}

export async function toggleSaveAction(initiativeId: string) {
  if (typeof initiativeId !== "string") return;
  const user = await getCurrentUser();
  if (!user || !(await getPublicInitiative(initiativeId))) return;
  await toggleSaved(user, initiativeId);
  revalidatePath(`/initiatives/${initiativeId}`);
}
