import { ORGANIZATION, renderEmail, type EmailParts } from "./layout";

const SITE = "{{ .SiteURL }}";
// Token hash links verify on our own route, so no PKCE cookie from the sign up request is needed.
const confirmLink = (type: string, next = "/dashboard") =>
  `${SITE}/auth/confirm?token_hash={{ .TokenHash }}&type=${type}&next=${next}`;

const INVITE_NEXT = "/reset-password/update?invite=1";

type Spec = {
  subject: string;
  preheader: string;
  eyebrow: string;
  heading: string;
  paragraphs: string[];
  action?: EmailParts["action"];
  linkFallback?: string;
  code?: string;
  welcome?: boolean;
  reason: string;
  ignore?: string;
};

const NOT_YOU =
  "If this was not you, reset your password now and contact us from the link below.";
const SECURITY_REASON =
  "You are receiving this email because of a change to your Sharing & Circular account.";
const SECURITY_ACTION = {
  label: "Reset your password",
  href: `${SITE}/reset-password`,
};

const security = (subject: string, heading: string, detail: string): Spec => ({
  subject,
  preheader: heading,
  eyebrow: "Security",
  heading,
  paragraphs: [
    detail,
    "If this was you, you do not need to do anything.",
    NOT_YOU,
  ],
  action: SECURITY_ACTION,
  reason: SECURITY_REASON,
});

export const AUTH_TEMPLATES: Record<string, Spec> = {
  confirmation: {
    subject: "Confirm your Sharing & Circular account",
    preheader: "Confirm your email address to finish creating your account.",
    eyebrow: "Welcome",
    heading: "Welcome to the Sharing & Circular Innovations Society Platform!",
    paragraphs: [
      "Confirm that {{ .Email }} is your address to finish creating your account.",
    ],
    action: { label: "Confirm email", href: confirmLink("email") },
    linkFallback: confirmLink("email"),
    welcome: true,
    reason:
      "You are receiving this email because someone used this address to create a Sharing & Circular account.",
    ignore: "If that was not you, ignore this email.",
  },
  recovery: {
    subject: "Reset your Sharing & Circular password",
    preheader: "Use this link to choose a new password.",
    eyebrow: "Password reset",
    heading: "Reset your password.",
    paragraphs: [
      "Use the button to choose a new password for {{ .Email }}. The link works once.",
    ],
    action: {
      label: "Choose a new password",
      href: confirmLink("recovery", "/reset-password/update"),
    },
    linkFallback: confirmLink("recovery", "/reset-password/update"),
    reason:
      "You are receiving this email because someone asked to reset the password for this address.",
    ignore:
      "If that was not you, ignore this email. Your password stays the same.",
  },
  magic_link: {
    subject: "Your Sharing & Circular sign in link",
    preheader: "Use this link to sign in. It works once.",
    eyebrow: "Sign in",
    heading: "Your sign in link.",
    paragraphs: [
      "Use the button to sign in as {{ .Email }}. The link works once.",
    ],
    action: { label: "Sign in", href: confirmLink("email") },
    linkFallback: confirmLink("email"),
    reason:
      "You are receiving this email because someone asked to sign in with this address.",
    ignore: "If that was not you, ignore this email.",
  },
  email_change: {
    subject: "Confirm your new email address",
    preheader: "Confirm your new email address.",
    eyebrow: "Email change",
    heading: "Confirm your new email address.",
    paragraphs: [
      "You asked to change your account email from {{ .Email }} to {{ .NewEmail }}.",
    ],
    action: { label: "Confirm new email", href: confirmLink("email_change") },
    linkFallback: confirmLink("email_change"),
    reason:
      "You are receiving this email because someone asked to change the email address on a Sharing & Circular account.",
    ignore:
      "If that was not you, ignore this email and your address stays the same.",
  },
  invite: {
    subject: "You've been invited to join Sharing & Circular as staff",
    preheader: "Set your password to join the Sharing & Circular staff.",
    eyebrow: "Staff invitation",
    heading: "You've been invited to join Sharing & Circular as staff.",
    paragraphs: [
      "Accept the invitation to set a password for {{ .Email }}. You will join as a Site Admin.",
    ],
    action: {
      label: "Accept invitation",
      href: confirmLink("invite", INVITE_NEXT),
    },
    linkFallback: confirmLink("invite", INVITE_NEXT),
    welcome: true,
    reason:
      "You are receiving this email because a Site Admin invited this address to join the Sharing & Circular staff.",
    ignore: "If you were not expecting it, ignore this email.",
  },
  reauthentication: {
    subject: "Your Sharing & Circular verification code",
    preheader: "Your verification code.",
    eyebrow: "Verification",
    heading: "Confirm it is you.",
    paragraphs: [
      "Enter this code to continue. It works once and expires soon.",
    ],
    code: "{{ .Token }}",
    reason:
      "You are receiving this email because an action on your Sharing & Circular account needs a code.",
    ignore: "If you did not ask for it, ignore this email.",
  },
  password_changed_notification: security(
    "Your Sharing & Circular password was changed",
    "Your password was changed.",
    "The password for {{ .Email }} was just changed.",
  ),
  email_changed_notification: security(
    "Your Sharing & Circular email address was changed",
    "Your email address was changed.",
    "The email address for your account changed from {{ .OldEmail }} to {{ .Email }}.",
  ),
  phone_changed_notification: security(
    "Your Sharing & Circular phone number was changed",
    "Your phone number was changed.",
    "The phone number for your account changed from {{ .OldPhone }} to {{ .Phone }}.",
  ),
  identity_linked_notification: security(
    "A sign in method was linked to your Sharing & Circular account",
    "A sign in method was linked.",
    "{{ .Provider }} was linked to your account for {{ .Email }}.",
  ),
  identity_unlinked_notification: security(
    "A sign in method was removed from your Sharing & Circular account",
    "A sign in method was removed.",
    "{{ .Provider }} was removed from your account for {{ .Email }}.",
  ),
  mfa_factor_enrolled_notification: security(
    "A verification method was added to your Sharing & Circular account",
    "A verification method was added.",
    "A {{ .FactorType }} verification method was added to your account for {{ .Email }}.",
  ),
  mfa_factor_unenrolled_notification: security(
    "A verification method was removed from your Sharing & Circular account",
    "A verification method was removed.",
    "A {{ .FactorType }} verification method was removed from your account for {{ .Email }}.",
  ),
};

export const authTemplateHtml = (name: string) => {
  const spec = AUTH_TEMPLATES[name];
  return renderEmail({
    siteUrl: SITE,
    title: spec.subject,
    preheader: spec.preheader,
    eyebrow: spec.eyebrow,
    heading: spec.heading,
    paragraphs: spec.paragraphs,
    code: spec.code,
    action: spec.action,
    linkFallback: spec.linkFallback,
    signoff: spec.welcome
      ? ["With thanks,", "The Team at Sharing & Circular Innovations Society"]
      : undefined,
    hero: spec.welcome ? "warm" : "calm",
    footer: [
      ORGANIZATION,
      [spec.reason, spec.ignore].filter(Boolean).join(" "),
    ],
  });
};
