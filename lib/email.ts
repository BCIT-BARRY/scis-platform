import { Resend } from "resend";
import { requireInProduction } from "@/lib/env";
import { unsubscribeToken } from "@/lib/unsubscribe";
import {
  emailAddresses,
  senderFor,
  type EmailCategory,
} from "@/lib/email/addresses";
import {
  ORGANIZATION,
  renderEmail,
  type EmailDetail,
} from "@/lib/email/layout";

export type { EmailCategory };

const REASON: Record<EmailCategory, string> = {
  account:
    "You are receiving this email because you used your address on the Sharing & Circular website.",
  notice:
    "You are receiving this notice because of an initiative you organize, support or help run on Sharing & Circular.",
  receipt:
    "You are receiving this receipt because you made a contribution through Sharing & Circular.",
  contact:
    "You are receiving this email because someone sent a message through the Sharing & Circular contact form.",
  alert:
    "You are receiving this alert because you are a Site Admin of Sharing & Circular.",
};

const EYEBROW: Record<EmailCategory, string> = {
  account: "Your account",
  notice: "Community update",
  receipt: "Receipt",
  contact: "Contact form",
  alert: "Error alert",
};

const SIGNOFF = ["With thanks,", "The Sharing & Circular team"];

const UNSUBSCRIBE_LINE =
  "To stop these updates, reply to this email with the word unsubscribe";

const BATCH_SIZE = 100;

const REPLY_LINE: Record<EmailCategory, string> = {
  account: "Reply to this email to reach our team.",
  notice: "Reply to this email to reach our team.",
  receipt: "Reply to this email to reach our team.",
  contact: "Reply to this email to answer the sender.",
  alert: "Search the Vercel logs for the digest to find the cause.",
};

export const emailMode: "resend" | "log" = process.env.RESEND_API_KEY
  ? "resend"
  : "log";

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  category: EmailCategory;
  heading?: string;
  eyebrow?: string;
  details?: EmailDetail[];
  tone?: "warm" | "calm";
  action?: { label: string; href: string };
  replyTo?: string;
  idempotencyKey?: string;
  unsubscribe?: boolean;
};

function render(message: EmailMessage) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { category, text: body, details } = message;
  const subject = message.subject.replace(/\s+/g, " ").trim();
  const tone =
    message.tone ??
    (category === "contact" || category === "alert" ? "calm" : "warm");
  const action = message.action && {
    label: message.action.label,
    href: message.action.href.startsWith("/")
      ? `${siteUrl}${message.action.href}`
      : message.action.href,
  };
  const token = message.unsubscribe ? unsubscribeToken(message.to) : null;
  const footer = [
    ORGANIZATION,
    REASON[category],
    REPLY_LINE[category],
    ...(message.unsubscribe
      ? [
          token
            ? `${UNSUBSCRIBE_LINE}, or open ${siteUrl}/unsubscribe?t=${token}`
            : `${UNSUBSCRIBE_LINE}.`,
        ]
      : []),
  ];
  const signoff = tone === "warm" ? SIGNOFF : undefined;
  const paragraphs = body.split(/\n{2,}/);
  const heading = message.heading ?? paragraphs.shift() ?? subject;
  const text = [
    message.heading,
    body,
    details?.map(({ label, value }) => `${label}: ${value}`).join("\n"),
    action && `${action.label}: ${action.href}`,
    signoff?.join("\n"),
    footer.join("\n"),
  ]
    .filter(Boolean)
    .join("\n\n");
  const html = renderEmail({
    siteUrl,
    title: subject,
    preheader: (paragraphs[0] ?? heading).split(/\n/)[0].slice(0, 110),
    eyebrow: message.eyebrow ?? EYEBROW[category],
    heading,
    paragraphs,
    details,
    action,
    signoff,
    hero: tone,
    footer,
  });
  return {
    subject,
    text,
    html,
    unsubscribeUrl: token && `${siteUrl}/api/unsubscribe?t=${token}`,
  };
}

type Rendered = ReturnType<typeof render>;

function toResend(
  message: EmailMessage,
  { subject, text, html, unsubscribeUrl }: Rendered,
) {
  const addresses = emailAddresses();
  return {
    from: senderFor(message.category),
    to: message.to,
    subject,
    text,
    html,
    replyTo: message.replyTo ?? addresses.support,
    tags: [{ name: "category", value: message.category }],
    ...(message.unsubscribe
      ? {
          headers: {
            "List-Unsubscribe": [
              unsubscribeUrl && `<${unsubscribeUrl}>`,
              `<mailto:${addresses.supportMailbox}?subject=unsubscribe>`,
            ]
              .filter(Boolean)
              .join(", "),
            ...(unsubscribeUrl && {
              "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
            }),
          },
        }
      : {}),
  };
}

const logEmail = (message: EmailMessage, { subject, text }: Rendered) =>
  console.info(
    `[email] ${message.category} to ${message.to}: ${subject}\n${text}`,
  );

const failure = (what: string, error: unknown) =>
  console.error(
    `[email] ${what} failed: ${error instanceof Error ? error.name : "UnknownError"}`,
  );

export async function sendEmail(message: EmailMessage): Promise<boolean> {
  if (!message.to) return false;
  requireInProduction("RESEND_API_KEY");
  const rendered = render(message);
  if (emailMode === "log") {
    logEmail(message, rendered);
    return false;
  }
  const payload = toResend(message, rendered);

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send(payload, {
      idempotencyKey: message.idempotencyKey,
    });
    if (error) {
      console.error(`[email] ${message.category} send failed: ${error.name}`);
      return false;
    }
    return true;
  } catch (error) {
    failure(`${message.category} send`, error);
    return false;
  }
}

export async function sendEmailBatch(
  messages: EmailMessage[],
  idempotencyKey?: string,
): Promise<void> {
  const deliverable = messages.filter((message) => message.to);
  if (deliverable.length === 0) return;
  requireInProduction("RESEND_API_KEY");
  const rendered = deliverable.map((message) => render(message));
  if (emailMode === "log") {
    deliverable.forEach((message, i) => logEmail(message, rendered[i]));
    return;
  }
  const payloads = deliverable.map((message, i) =>
    toResend(message, rendered[i]),
  );
  const resend = new Resend(process.env.RESEND_API_KEY);
  for (let start = 0; start < payloads.length; start += BATCH_SIZE) {
    try {
      const { error } = await resend.batch.send(
        payloads.slice(start, start + BATCH_SIZE),
        { idempotencyKey: idempotencyKey && `${idempotencyKey}-${start}` },
      );
      if (error) console.error(`[email] batch send failed: ${error.name}`);
    } catch (error) {
      failure("batch send", error);
    }
  }
}
