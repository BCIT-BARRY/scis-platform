import { z } from "zod";
import {
  INITIATIVE_TYPES,
  OFFER_KINDS,
  RESOURCE_TOPICS,
  RESOURCE_TYPES,
} from "@/lib/domain/catalog";

const name = z
  .string()
  .trim()
  .min(1, "Please enter your name")
  .max(100, "Keep your name under 100 characters");
const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address"));
const optionalPostalCode = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^([A-Z]\d[A-Z] ?\d[A-Z]\d)?$/, "Enter a valid Canadian postal code")
  .transform((code) => code && `${code.slice(0, 3)} ${code.slice(-3)}`);
const consent = z.literal("on", {
  error: "Please agree before continuing",
});
const longText = (max: number) =>
  z.string().trim().max(max, `Keep this under ${max} characters`);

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
  note: longText(1000),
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
  name: z
    .string()
    .trim()
    .min(1, "Please give your initiative a name")
    .max(100, "Keep the name under 100 characters"),
  type: z.enum(INITIATIVE_TYPES, { error: "Please choose a type" }),
  city: z
    .string()
    .trim()
    .min(1, "Where would this be located?")
    .max(100, "Keep this under 100 characters"),
  description: longText(2000),
});

export const contactSchema = z.object({
  name,
  email,
  topic: z.string().trim().max(60).optional(),
  message: z
    .string()
    .trim()
    .min(1, "Please write a message")
    .max(2000, "Keep this under 2000 characters"),
});

export const updateSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Write an update first")
    .max(2000, "Keep this under 2000 characters"),
});

export const initiativeEditSchema = proposalSchema.pick({
  name: true,
  city: true,
  description: true,
});

export const resourceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Give the resource a title")
    .max(120, "Keep the title under 120 characters"),
  type: z.enum(RESOURCE_TYPES, { error: "Choose a type" }),
  topic: z.enum(RESOURCE_TOPICS, { error: "Choose a topic" }),
  description: z
    .string()
    .trim()
    .min(1, "Describe what this resource helps with")
    .max(500, "Keep this under 500 characters"),
  url: z.union([
    z.literal(""),
    z.url({ protocol: /^https$/, error: "Enter a full https:// link" }),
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

const password = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(128, "Keep your password under 128 characters");

export const signupSchema = z.object({
  name,
  email,
  password,
  role: z.enum(["supporter", "organizer"], {
    error: "Choose how you'll use the platform",
  }),
  postalCode: optionalPostalCode,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

export const resetRequestSchema = z.object({ email });

export const newPasswordSchema = z
  .object({ password, confirm: z.string() })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "Passwords do not match",
  });

export const profileSchema = z.object({
  name,
  postalCode: optionalPostalCode,
  emailUpdates: z.literal("on").optional(),
});
