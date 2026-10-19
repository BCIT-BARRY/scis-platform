import { Resend } from "resend";

const from =
  process.env.EMAIL_FROM ?? "Sharing & Circular <no-reply@sharingcircular.org>";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const emailMode: "resend" | "log" = process.env.RESEND_API_KEY
  ? "resend"
  : "log";

const absolute = (text: string) =>
  text.replace(/(^|\s)(\/[a-z0-9/_-]*)/gi, `$1${siteUrl}$2`);

export async function sendEmail(message: {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}) {
  if (!message.to) return;
  const text = absolute(message.text);
  if (emailMode === "log") {
    console.info(`[email] to ${message.to}: ${message.subject}\n${text}`);
    return;
  }
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from,
    to: message.to,
    subject: message.subject,
    text,
    replyTo: message.replyTo,
  });
  if (error) console.error("[email] send failed", error);
}
