import { z } from "zod";
import { cleanBlock, cleanLine } from "@/lib/input";
import {
  INITIATIVE_TYPES,
  OFFER_KINDS,
  RESOURCE_TOPICS,
  RESOURCE_TYPES,
} from "@/lib/domain/catalog";

const repeatedRun = (length: number) =>
  new RegExp(String.raw`(.)\1{${length - 1}}`, "iu");

const NAME_MAX_WORD = 30;
const name = z
  .string()
  .transform(cleanLine)
  .pipe(
    z
      .string()
      .min(1, "Please enter your name")
      .max(60, "Keep your name under 60 characters")
      .regex(
        /^[\p{L}\p{M} '’.-]+$/u,
        "Use only letters, spaces, apostrophes, hyphens and periods in your name",
      )
      .regex(/^(?:[^\p{L}]*\p{L}){2}/u, "Use at least 2 letters in your name")
      .refine(
        (value) => !repeatedRun(4).test(value),
        "Check your name for repeated letters",
      )
      .refine(
        (value) =>
          value.split(" ").every((word) => word.length <= NAME_MAX_WORD),
        `Keep each part of your name to ${NAME_MAX_WORD} characters or fewer`,
      ),
  );

const freeText = (
  max: number,
  {
    empty,
    multiline = false,
    repeat = 10,
  }: {
    empty?: string;
    multiline?: boolean;
    repeat?: number;
  } = {},
) => {
  const limited = z.string().max(max, `Keep this under ${max} characters`);
  return z
    .string()
    .transform(multiline ? cleanBlock : cleanLine)
    .pipe(
      (empty ? limited.min(1, empty) : limited)
        .refine((value) => !value || /\p{L}/u.test(value), "Use some letters")
        .refine(
          (value) => !repeatedRun(repeat).test(value),
          "Remove the repeated characters",
        ),
    );
};

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter your email address")
  .max(254, "Keep your email under 254 characters")
  .pipe(z.email("Enter a valid email address"));
const optionalPostalCode = z
  .string()
  .transform((code) => code.replace(/\s+/g, "").toUpperCase())
  .pipe(
    z
      .string()
      .regex(
        /^([ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]\d[ABCEGHJ-NPRSTV-Z]\d)?$/,
        "Enter a valid Canadian postal code",
      ),
  )
  .transform((code) => code && `${code.slice(0, 3)} ${code.slice(3)}`);
const consent = z.literal("on", {
  error: "Please agree before continuing",
});

export const supportSchema = (postalRequired: boolean) =>
  z.object({
    name,
    email,
    postalCode: postalRequired
      ? optionalPostalCode.refine(
          Boolean,
          "Enter your postal code so we know you're local",
        )
      : optionalPostalCode,
    consent,
  });

export const offerSchema = z.object({
  kind: z.enum(OFFER_KINDS),
  name,
  email,
  note: freeText(1000, { multiline: true }),
});

export const contributionSchema = z
  .object({
    preset: z.string(),
    custom: z.string().trim(),
    frequency: z.enum(["once", "monthly"], {
      error: "Choose one time or monthly",
    }),
    name,
    email,
  })
  .transform(({ preset, custom, ...rest }) => ({
    ...rest,
    amount: /^\d+$/.test(custom || preset) ? Number(custom || preset) : NaN,
  }))
  .refine(
    ({ amount }) => Number.isInteger(amount) && amount >= 1 && amount <= 10000,
    {
      path: ["custom"],
      message: "Enter a whole dollar amount from 1 to 10,000",
    },
  );

export const proposalSchema = z.object({
  name: freeText(100, {
    empty: "Please give your initiative a name",
    repeat: 4,
  }),
  type: z.enum(INITIATIVE_TYPES, { error: "Please choose a type" }),
  city: freeText(100, { empty: "Where would this be located?", repeat: 4 }),
  description: freeText(2000, { multiline: true }),
});

export const contactSchema = z.object({
  name,
  email,
  topic: freeText(60).optional(),
  message: freeText(2000, {
    empty: "Please write a message",
    multiline: true,
  }),
});

export const updateSchema = z.object({
  body: freeText(2000, { empty: "Write an update first", multiline: true }),
});

export const needsSchema = z.object({
  needs: z.string().max(1500, "Keep this under 1,500 characters."),
});

export const initiativeEditSchema = proposalSchema.pick({
  name: true,
  city: true,
  description: true,
});

export const resourceSchema = z.object({
  title: freeText(120, { empty: "Give the resource a title" }),
  type: z.enum(RESOURCE_TYPES, { error: "Choose a type" }),
  topic: z.enum(RESOURCE_TOPICS, { error: "Choose a topic" }),
  description: freeText(500, {
    empty: "Describe what this resource helps with",
    multiline: true,
  }),
  url: z.union([
    z.literal(""),
    z
      .url({ protocol: /^https$/, error: "Enter a full https:// link" })
      .max(2000, "Keep this link under 2000 characters"),
  ]),
});

const threshold = z.coerce
  .number({ error: "Enter a number" })
  .int("Enter a whole number")
  .min(1, "Must be at least 1")
  .max(100000, "Must be 100,000 or less");

export const settingsSchema = z.object({
  interest: threshold,
  forming: threshold,
});

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;
export const LOGIN_PASSWORD_MAX = 128;
export const PASSWORD_RULES = [
  {
    label: `At least ${PASSWORD_MIN} characters`,
    met: (value: string) => value.length >= PASSWORD_MIN,
  },
];

const password = z
  .string()
  .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters`)
  .max(PASSWORD_MAX, `Keep your password under ${PASSWORD_MAX} characters`)
  .refine(
    (value) => new TextEncoder().encode(value).length <= PASSWORD_MAX,
    "Use a shorter password. Accented letters and emoji count extra.",
  )
  .refine(
    (value) => value.trim() !== "",
    "Use more than spaces in your password",
  );

export const signupSchema = z
  .object({
    name,
    email,
    password,
    role: z.enum(["supporter", "organizer"], {
      error: "Choose how you'll use the platform",
    }),
    postalCode: optionalPostalCode,
  })
  .refine((v) => v.password.toLowerCase() !== v.email, {
    path: ["password"],
    message: "Choose a password that is not your email address",
  });

export const loginSchema = z.object({
  email,
  password: z
    .string()
    .min(1, "Enter your password")
    .max(LOGIN_PASSWORD_MAX, "That password is too long"),
});

export const resetRequestSchema = z.object({ email });

export const inviteStaffSchema = z.object({ email });

export const newPasswordSchema = z
  .object({
    password,
    confirm: z.string().min(1, "Confirm your new password"),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "Passwords do not match",
  });

export const profileSchema = z.object({
  name,
  postalCode: optionalPostalCode,
  emailUpdates: z.literal("on").optional(),
});

const supporterCount = z
  .string()
  .trim()
  .regex(/^\d{1,6}$/, "Enter a whole number from 1 to 999999")
  .transform(Number)
  .pipe(z.number().min(1, "Enter a whole number from 1 to 999999"));

export const thresholdsSchema = z.object({
  interest: supporterCount,
  forming: supporterCount,
});
