import type { OfferKind } from "@/lib/domain/catalog";
import { OFFER_COPY } from "@/lib/domain/catalog";
import { sendEmail, sendEmailBatch } from "@/lib/email";
import { requireInProduction } from "@/lib/env";
import {
  firstName,
  formatCents,
  formatDate,
  receiptReference,
} from "@/lib/format";
import {
  repo,
  type Contribution,
  type Initiative,
  type NewContribution,
  type Offer,
  type StripeKey,
} from "./index";

const ACK_WINDOW_MS = 24 * 60 * 60 * 1000;
const RESEND_WINDOW_MS = 60 * 60 * 1000;
const publicHref = (i: Initiative) => `/initiatives/${i.id}`;
const manageHref = (i: Initiative) => `/organizer/initiatives/${i.id}/manage`;

export async function notify(
  userId: string | null,
  text: string,
  href: string,
) {
  if (!userId) return;
  await repo.addNotification({ userId, text, href });
}

async function emailOwner(
  initiative: Initiative,
  notice: {
    subject: string;
    eyebrow: string;
    heading: string;
    body: string;
    replyTo?: string;
  },
) {
  if (!initiative.ownerId) return;
  const owner = await repo.getUser(initiative.ownerId);
  if (owner?.emailUpdates) {
    await sendEmail({
      to: owner.email,
      subject: notice.subject,
      eyebrow: notice.eyebrow,
      heading: notice.heading,
      text: notice.body,
      category: "notice",
      action: { label: "View initiative", href: publicHref(initiative) },
      replyTo: notice.replyTo,
    });
  }
}

export async function addSupport(
  initiative: Initiative,
  input: { name: string; email: string; postalCode: string },
  userId: string | null,
) {
  const counting =
    initiative.stage === "interest" || initiative.stage === "forming";
  const isNew = await repo.addSupport(
    { initiativeId: initiative.id, userId, ...input },
    counting,
  );
  if (!isNew) return;
  const text = `${firstName(input.name)} added their name to ${initiative.name}.`;
  await notify(initiative.ownerId, text, manageHref(initiative));
  await emailOwner(initiative, {
    subject: `New supporter for ${initiative.name}`,
    eyebrow: "New supporter",
    heading: text,
    body: "Your community is growing.",
  });
  await sendEmail({
    to: input.email,
    subject: `You are backing ${initiative.name}`,
    eyebrow: "Thank you",
    heading: `You are backing ${initiative.name}.`,
    text: `Thanks for adding your name. Every name shows neighbours that ${initiative.name} is wanted.\n\nFollow along to see what happens next.`,
    category: "account",
    action: { label: "Follow its progress", href: publicHref(initiative) },
  });
}

export async function recordContribution(
  initiative: Initiative,
  input: Omit<NewContribution, "initiativeId">,
) {
  const contribution = await repo.addContribution({
    initiativeId: initiative.id,
    ...input,
  });
  const text = `${formatCents(contribution.amountCents)} ${
    input.frequency === "monthly" ? "monthly " : ""
  }contribution to ${initiative.name}.`;
  await sendReceipt(initiative, contribution);
  try {
    await notify(initiative.ownerId, text, manageHref(initiative));
    await emailOwner(initiative, {
      subject: `New contribution to ${initiative.name}`,
      eyebrow: "New contribution",
      heading: text,
      body: "Every gift keeps it moving.",
    });
  } catch (error) {
    console.error(
      `[contribution] owner notice failed: ${error instanceof Error ? error.name : "UnknownError"}`,
    );
  }
  return contribution;
}

export async function sendReceipt(
  initiative: Initiative,
  contribution: Contribution,
) {
  if (!contribution.email) return;
  const amount = formatCents(contribution.amountCents);
  const monthly = contribution.frequency === "monthly";
  const renewal =
    monthly && !contribution.stripeSessionId && !!contribution.stripeInvoiceId;
  await sendEmail({
    to: contribution.email,
    subject: `Receipt for your ${monthly ? "monthly " : ""}${amount} gift to ${initiative.name}`,
    eyebrow: "Receipt",
    heading: renewal
      ? "Your monthly gift just renewed."
      : `Thank you for backing ${initiative.name}.`,
    text: renewal
      ? `Your monthly gift of ${amount} to ${initiative.name} went through. Thank you for sticking with us.`
      : monthly
        ? `You are now giving ${amount} every month to ${initiative.name}. We will email a receipt each time it renews.`
        : `Your gift of ${amount} helps ${initiative.name} grow. Keep this email as your receipt.`,
    details: [
      { label: "Amount", value: amount, large: true },
      { label: "Gift", value: monthly ? "Monthly" : "One time" },
      { label: "Initiative", value: initiative.name },
      { label: "Date", value: formatDate(contribution.createdAt) },
      { label: "Reference", value: receiptReference(contribution.id) },
    ],
    category: "receipt",
    idempotencyKey: `receipt-${contribution.stripeSessionId ?? contribution.stripeInvoiceId ?? contribution.id}`,
  });
}

export async function refundContribution(
  contribution: Contribution,
  refundedCents: number,
) {
  const refund = await repo.refundContribution(contribution.id, refundedCents);
  if (!refund) return null;
  const initiative = await repo.getInitiative(contribution.initiativeId);
  if (initiative && contribution.email) {
    const amount = formatCents(refund.addedCents);
    await sendEmail({
      to: contribution.email,
      subject: `Refund of ${amount} from ${initiative.name}`,
      eyebrow: "Refund",
      heading: "Your refund is on its way.",
      text: `We refunded ${amount} of your gift to ${initiative.name}. Your bank can take 5 to 10 business days to show it.`,
      details: [
        { label: "Refunded", value: amount, large: true },
        { label: "Initiative", value: initiative.name },
        { label: "Reference", value: receiptReference(contribution.id) },
      ],
      category: "receipt",
      idempotencyKey: `refund-${contribution.id}-${refund.contribution.refundedCents}`,
    });
  }
  return refund.contribution;
}

export async function resendReceipt(contribution: Contribution) {
  if (contribution.refundedCents >= contribution.amountCents) {
    return "refunded";
  }
  const initiative = await repo.getInitiative(contribution.initiativeId);
  const claimed = await repo.claimReceiptResend(
    contribution.id,
    new Date(Date.now() - RESEND_WINDOW_MS),
  );
  if (!initiative || !claimed) return "wait";
  await sendReceipt(initiative, contribution);
  return "sent";
}

export const getContribution = (contributionId: string) =>
  repo.getContribution(contributionId);

export const contributionByStripe = (key: StripeKey, value: string) =>
  repo.contributionByStripe(key, value);

export async function addOffer(
  initiative: Initiative,
  input: { kind: OfferKind; name: string; email: string; note: string },
  userId: string | null,
) {
  const note = input.note || OFFER_COPY[input.kind].fallbackNote;
  await repo.addOffer({
    initiativeId: initiative.id,
    userId,
    kind: input.kind,
    name: input.name,
    email: input.email,
    note,
    status: "pending",
  });
  const text = `New ${OFFER_COPY[input.kind].fallbackNote.toLowerCase()} for ${initiative.name}.`;
  await notify(initiative.ownerId, text, manageHref(initiative));
  await emailOwner(initiative, {
    subject: text,
    eyebrow: "New offer of help",
    heading: text,
    body: `${input.name} (${input.email}): ${note}\n\nReply to this email to answer them directly.`,
    replyTo: input.email,
  });
}

export const offersFor = (initiativeId: string) => repo.offersFor(initiativeId);
export const getOffer = (offerId: string) => repo.getOffer(offerId);

export async function decideOffer(
  offer: Offer,
  status: "approved" | "declined",
) {
  await repo.setOfferStatus(offer.id, status);
  const initiative = await repo.getInitiative(offer.initiativeId);
  if (!initiative) return;
  const accepted = status === "approved";
  await sendEmail({
    to: offer.email,
    subject: accepted
      ? `Good news from ${initiative.name}`
      : `An update on your offer to ${initiative.name}`,
    eyebrow: "Your offer",
    heading: accepted
      ? "The organizers accepted your offer."
      : "Thank you for stepping forward.",
    text: accepted
      ? `${initiative.name} is glad to have you. They will be in touch soon.\n\nYour offer: ${offer.note}`
      : `The organizers could not take up your offer to ${initiative.name} right now. Please watch for other ways to help.\n\nYour offer: ${offer.note}`,
    category: "notice",
    action: { label: "See the initiative", href: publicHref(initiative) },
  });
}

export const contributionsFor = (initiativeId: string) =>
  repo.contributionsFor(initiativeId);

export async function postUpdate(initiative: Initiative, body: string) {
  const update = await repo.addUpdate(initiative.id, body);
  const supporters = await repo.supportsFor(initiative.id);
  const userIds = new Set(
    supporters.map((s) => s.userId).filter((id): id is string => Boolean(id)),
  );
  for (const userId of userIds) {
    await notify(
      userId,
      `${initiative.name} posted an update.`,
      publicHref(initiative),
    );
  }
  const accounts = new Map(
    (await repo.userContacts([...userIds])).map((user) => [user.id, user]),
  );
  const emails = new Set<string>();
  for (const support of supporters) {
    const user = support.userId ? accounts.get(support.userId) : undefined;
    if (user ? user.emailUpdates : support.email) {
      emails.add((user?.email ?? support.email).toLowerCase());
    }
  }
  const suppressed = await repo.suppressedEmails([...emails]);
  await sendEmailBatch(
    [...emails]
      .filter((to) => !suppressed.has(to))
      .map((to) => ({
        to,
        subject: `Update from ${initiative.name}`,
        eyebrow: "Update",
        heading: `${initiative.name} has news.`,
        text: body,
        category: "notice" as const,
        action: { label: "Read more", href: publicHref(initiative) },
        unsubscribe: true,
      })),
    `update-${update.id}`,
  );
  return update;
}

export async function supporterActivity(userId: string) {
  const supportedIds = new Set(
    (await repo.supportsBy(userId)).map((s) => s.initiativeId),
  );
  const supported = (
    await Promise.all([...supportedIds].map((id) => repo.getInitiative(id)))
  ).filter((i): i is Initiative => Boolean(i));
  return {
    supported,
    contributions: await repo.contributionsBy(userId),
    offers: await repo.offersBy(userId),
    notifications: await repo.notificationsFor(userId),
  };
}

export async function saveContactMessage(input: {
  name: string;
  email: string;
  message: string;
}) {
  const repeat = await repo.countMessagesSince(
    input.email,
    new Date(Date.now() - ACK_WINDOW_MS),
  );
  const saved = await repo.saveContactMessage(input);
  const inbox = requireInProduction("SCIS_CONTACT_EMAIL");
  if (inbox) {
    await sendEmail({
      to: inbox,
      replyTo: input.email,
      subject: `Website message from ${input.name}`,
      heading: "A new message from the website.",
      text: `${input.name} (${input.email}) wrote:\n\n${input.message}`,
      category: "contact",
    });
  } else {
    console.info("[email] contact notice skipped, SCIS_CONTACT_EMAIL is unset");
  }
  if (repeat === 0) {
    await sendEmail({
      to: input.email,
      subject: "We received your message",
      eyebrow: "Message received",
      heading: "We got your message.",
      text: "Thanks for writing. Our team will read it and reply by email as soon as we can.",
      category: "account",
    });
  }
  return saved;
}
