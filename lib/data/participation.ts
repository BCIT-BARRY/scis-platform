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
} from "./index";

const ACK_WINDOW_MS = 24 * 60 * 60 * 1000;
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
  subject: string,
  body: string,
  replyTo?: string,
) {
  if (!initiative.ownerId) return;
  const owner = await repo.getUser(initiative.ownerId);
  if (owner?.emailUpdates) {
    await sendEmail({
      to: owner.email,
      subject,
      text: body,
      category: "notice",
      action: { label: "Manage initiative", href: manageHref(initiative) },
      replyTo,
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
  await emailOwner(initiative, `New supporter for ${initiative.name}`, text);
  await sendEmail({
    to: input.email,
    subject: `You are backing ${initiative.name}`,
    text: `Thanks. Your name is added to ${initiative.name}.`,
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
    await emailOwner(
      initiative,
      `New contribution to ${initiative.name}`,
      text,
    );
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
  await sendEmail({
    to: contribution.email,
    subject: `Receipt: ${formatCents(contribution.amountCents)} to ${initiative.name}`,
    text: [
      `Thank you for contributing ${formatCents(contribution.amountCents)}${
        contribution.frequency === "monthly" ? " per month" : ""
      } to ${initiative.name}.`,
      `Reference: ${receiptReference(contribution.id)}\nDate: ${formatDate(contribution.createdAt)}`,
      "Sharing and Circular Innovations Society, 1308 Merritt Street, Victoria, BC V8X 2P6",
    ].join("\n\n"),
    category: "receipt",
    idempotencyKey: `receipt-${contribution.stripeSessionId ?? contribution.stripeInvoiceId ?? contribution.id}`,
  });
}

export const getContribution = (contributionId: string) =>
  repo.getContribution(contributionId);

export const contributionByStripe = (
  key: "stripeSessionId" | "stripeInvoiceId",
  value: string,
) => repo.contributionByStripe(key, value);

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
  await emailOwner(
    initiative,
    text,
    `${input.name} (${input.email}): ${note}`,
    input.email,
  );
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
  await sendEmail({
    to: offer.email,
    subject: `${initiative.name}: your offer was ${status}`,
    text:
      status === "approved"
        ? `The organizers accepted your offer (${offer.note}). They will be in touch.`
        : `The organizers could not take up your offer (${offer.note}) right now. Thank you for stepping forward.`,
    category: "notice",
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
  await sendEmailBatch(
    [...emails].map((to) => ({
      to,
      subject: `Update from ${initiative.name}`,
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
      text: "Thanks for writing. We received your message and will reply by email.",
      category: "account",
    });
  }
  return saved;
}
