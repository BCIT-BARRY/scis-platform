"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getContribution, resendReceipt } from "@/lib/data/participation";

export async function resendReceiptAction(formData: FormData) {
  const ref = z.uuid().safeParse(formData.get("ref"));
  const contribution = ref.success ? await getContribution(ref.data) : null;
  if (!contribution) redirect("/dashboard");
  const result = await resendReceipt(contribution);
  redirect(`/contribute/confirmation?ref=${contribution.id}&resend=${result}`);
}
