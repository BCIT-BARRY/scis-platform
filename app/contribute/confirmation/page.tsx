import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { resendReceiptAction } from "@/app/actions/receipts";
import { PageHero } from "@/components/initiatives/PageHero";
import pages from "@/components/initiatives/pages.module.css";
import { Hl } from "@/components/site/Decor";
import { Reveal } from "@/components/site/Reveal";
import { SubmitButton } from "@/components/ui/form";
import { recordCheckoutSession } from "@/lib/contributions";
import { getInitiative } from "@/lib/data/initiatives";
import {
  contributionByStripe,
  getContribution,
} from "@/lib/data/participation";
import {
  formatCents,
  formatDate,
  maskEmail,
  receiptReference,
} from "@/lib/format";
import { stripe, stripeMode } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Contribution received",
  robots: { index: false },
};

const paramsSchema = z.object({
  ref: z.uuid().optional(),
  session_id: z
    .string()
    .regex(/^cs_(live|test)_[A-Za-z0-9]+$/)
    .optional(),
  resend: z.enum(["sent", "wait", "refunded"]).optional().catch(undefined),
});

const RESEND_MESSAGE = {
  sent: "We sent your receipt again.",
  wait: "A receipt was sent recently. Please try again in an hour.",
  refunded: "This contribution was refunded, so there is no receipt to send.",
} as const;

async function contributionFromSession(sessionId: string) {
  const existing = await contributionByStripe("stripeSessionId", sessionId);
  if (existing || stripeMode() !== "stripe") return existing;
  const session = await stripe()
    .checkout.sessions.retrieve(sessionId)
    .catch(() => null);
  return session
    ? ((await recordCheckoutSession(session)) ?? undefined)
    : undefined;
}

export default async function ConfirmationPage({
  searchParams,
}: PageProps<"/contribute/confirmation">) {
  const params = paramsSchema.safeParse(await searchParams);
  if (!params.success) notFound();
  const { ref, session_id: sessionId, resend } = params.data;

  let contribution = ref ? await getContribution(ref) : undefined;
  if (!contribution && sessionId) {
    contribution = await contributionFromSession(sessionId);
  }
  const initiative =
    contribution && (await getInitiative(contribution.initiativeId));
  if (!contribution || !initiative) notFound();

  const refunded = contribution.refundedCents > 0;
  const fullyRefunded = contribution.refundedCents >= contribution.amountCents;
  const rows = [
    ["Initiative", initiative.name],
    [
      "Amount",
      `${formatCents(contribution.amountCents)}${contribution.frequency === "monthly" ? " monthly" : ""}`,
    ],
    ["Date", formatDate(contribution.createdAt)],
    ...(refunded
      ? [
          [
            "Status",
            fullyRefunded
              ? "Refunded"
              : `${formatCents(contribution.refundedCents)} refunded`,
          ],
        ]
      : []),
    ["Receipt sent to", maskEmail(contribution.email)],
    ["Reference", receiptReference(contribution.id)],
  ];

  return (
    <PageHero
      topWidth={760}
      eyebrow="Thank you"
      title={
        <>
          Contribution <Hl size="hero">received</Hl>
        </>
      }
      lede={`The ${initiative.name} organizers can see your support right away.`}
      actions={
        <>
          <Link
            href={`/initiatives/${initiative.id}`}
            className="btn btn-primary"
          >
            Back to {initiative.name}
          </Link>
          <Link href="/initiatives" className="btn btn-outline">
            Browse more initiatives
          </Link>
        </>
      }
    >
      <Reveal delay={0.5} className={`${pages.receipt} stack`}>
        <dl>
          {rows.map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd className="num">{value}</dd>
            </div>
          ))}
        </dl>
        {!fullyRefunded && (
          <form action={resendReceiptAction}>
            <input type="hidden" name="ref" value={contribution.id} />
            <SubmitButton variant="btn-outline" pendingLabel="Sending…">
              Email my receipt again
            </SubmitButton>
          </form>
        )}
        {resend && <p role="status">{RESEND_MESSAGE[resend]}</p>}
      </Reveal>
    </PageHero>
  );
}
