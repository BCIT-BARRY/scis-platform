import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { PageHero } from "@/components/initiatives/PageHero";
import pages from "@/components/initiatives/pages.module.css";
import { Hl } from "@/components/site/Decor";
import { Reveal } from "@/components/site/Reveal";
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
});

async function contributionFromSession(sessionId: string) {
  const existing = await contributionByStripe("stripeSessionId", sessionId);
  if (existing) return existing;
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
  const { ref, session_id: sessionId } = params.data;

  let contribution = ref ? await getContribution(ref) : undefined;
  if (!contribution && sessionId && stripeMode() === "stripe") {
    contribution = await contributionFromSession(sessionId);
  }
  const initiative =
    contribution && (await getInitiative(contribution.initiativeId));
  if (!contribution || !initiative) notFound();

  const rows = [
    ["Initiative", initiative.name],
    [
      "Amount",
      `${formatCents(contribution.amountCents)}${contribution.frequency === "monthly" ? " monthly" : ""}`,
    ],
    ["Date", formatDate(contribution.createdAt)],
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
      <Reveal delay={0.5} className={pages.receipt}>
        <dl>
          {rows.map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd className="num">{value}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </PageHero>
  );
}
