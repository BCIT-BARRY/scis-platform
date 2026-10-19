import type { OfferKind } from "@/lib/domain/catalog";
import { OFFER_COPY } from "@/lib/domain/catalog";
import { sendEmail } from "@/lib/email";
import { formatCents } from "@/lib/format";
import {
  repo,
  type Contribution,
  type Initiative,
  type NewContribution,
  type Offer,
} from "./index";

const firstName = (name: string) => name.split(" ")[0];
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
) {
  if (!initiative.ownerId) return;
  const owner = await repo.getUser(initiative.ownerId);
  if (owner?.emailUpdates) {
    await sendEmail({
      to: owner.email,
      subject,
      text: `${body}\n\nManage it: ${manageHref(initiative)}`,
    });
  }
}

export async function addSupport(
  initiative: Initiative,
  input: { name: string; email: string; postalCode: string },
  userId: string | null,
) {
  await repo.addSupport({ initiativeId: initiative.id, userId, ...input });
  // Repeat supports from one person are counted on purpose.
  if (initiative.stage === "interest" || initiative.stage === "forming") {
    await repo.incrementInitiative(initiative.id, "supporters", 1);
  }
  const text = `${firstName(input.name)} added their name to ${initiative.name}.`;
  await notify(initiative.ownerId, text, manageHref(initiative));
  await emailOwner(initiative, `New supporter for ${initiative.name}`, text);
  await sendEmail({
    to: input.email,
    subject: `You are backing ${initiative.name}`,
    text: `Thanks, ${firstName(input.name)}. Your name is added to ${initiative.name}. Follow its progress: ${publicHref(initiative)}`,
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
  await notify(initiative.ownerId, text, manageHref(initiative));
  await emailOwner(initiative, `New contribution to ${initiative.name}`, text);
  await sendReceipt(initiative, contribution);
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
      `Reference: ${contribution.id}`,
      `Date: ${contribution.createdAt.toDateString()}`,
      "Sharing and Circular Innovations Society, 1308 Merritt Street, Victoria, BC V8X 2P6",
    ].join("\n"),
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
  await repo.addOffer({
    initiativeId: initiative.id,
    userId,
    kind: input.kind,
    name: input.name,
    email: input.email,
    note: input.note || OFFER_COPY[input.kind].fallbackNote,
    status: "pending",
  });
  const text = `New ${OFFER_COPY[input.kind].fallbackNote.toLowerCase()} for ${initiative.name}.`;
  await notify(initiative.ownerId, text, manageHref(initiative));
  await emailOwner(
    initiative,
    text,
    `${input.name} (${input.email}): ${input.note}`,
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
  const emails = new Set<string>();
  for (const support of supporters) {
    const user = support.userId ? await repo.getUser(support.userId) : null;
    if (user ? user.emailUpdates : support.email) {
      emails.add(user?.email ?? support.email);
    }
  }
  for (const to of emails) {
    await sendEmail({
      to,
      subject: `Update from ${initiative.name}`,
      text: `${body}\n\nRead more: ${publicHref(initiative)}`,
    });
  }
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
  const saved = await repo.saveContactMessage(input);
  const inbox = process.env.SCIS_CONTACT_EMAIL;
  if (inbox) {
    await sendEmail({
      to: inbox,
      replyTo: input.email,
      subject: `Website message from ${input.name}`,
      text: input.message,
    });
  }
  return saved;
}
