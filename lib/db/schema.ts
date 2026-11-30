import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const profiles = pgTable("profiles", {
  // Matches auth.users.id when Supabase Auth is on.
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role", { enum: ["supporter", "organizer", "admin"] })
    .notNull()
    .default("supporter"),
  postalCode: text("postal_code").notNull().default(""),
  emailUpdates: boolean("email_updates").notNull().default(true),
  suspended: boolean("suspended").notNull().default(false),
  passwordHash: text("password_hash"),
  createdAt: createdAt(),
});

export const initiatives = pgTable(
  "initiatives",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    type: text("type", {
      enum: ["tool", "repair", "maker", "things"],
    }).notNull(),
    stage: text("stage", { enum: ["interest", "forming", "active", "funded"] })
      .notNull()
      .default("interest"),
    status: text("status", {
      enum: ["pending", "published", "rejected", "archived"],
    })
      .notNull()
      .default("pending"),
    city: text("city").notNull(),
    lat: doublePrecision("lat"),
    lng: doublePrecision("lng"),
    description: text("description").notNull(),
    ownerId: uuid("owner_id").references(() => profiles.id, {
      onDelete: "set null",
    }),
    proposerName: text("proposer_name").notNull(),
    proposerEmail: text("proposer_email").notNull(),
    supporters: integer("supporters").notNull().default(0),
    raisedCents: integer("raised_cents").notNull().default(0),
    featured: boolean("featured").notNull().default(false),
    advancementRequested: boolean("advancement_requested")
      .notNull()
      .default(false),
    flagged: boolean("flagged").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("initiatives_status_idx").on(t.status, t.stage)],
);

export const supports = pgTable(
  "supports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    initiativeId: text("initiative_id")
      .notNull()
      .references(() => initiatives.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => profiles.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    postalCode: text("postal_code").notNull().default(""),
    createdAt: createdAt(),
  },
  (t) => [
    index("supports_initiative_idx").on(t.initiativeId),
    uniqueIndex("supports_initiative_email_idx").on(
      t.initiativeId,
      sql`lower(${t.email})`,
    ),
  ],
);

export const contributions = pgTable(
  "contributions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    initiativeId: text("initiative_id")
      .notNull()
      .references(() => initiatives.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => profiles.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    amountCents: integer("amount_cents").notNull(),
    frequency: text("frequency", { enum: ["once", "monthly"] }).notNull(),
    stripeSessionId: text("stripe_session_id").unique(),
    stripeInvoiceId: text("stripe_invoice_id").unique(),
    stripeSubscriptionId: text("stripe_subscription_id"),
    stripePaymentIntentId: text("stripe_payment_intent_id"),
    refundedCents: integer("refunded_cents").notNull().default(0),
    receiptResentAt: timestamp("receipt_resent_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    index("contributions_initiative_idx").on(t.initiativeId),
    index("contributions_payment_intent_idx").on(t.stripePaymentIntentId),
  ],
);

export const offers = pgTable(
  "offers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    initiativeId: text("initiative_id")
      .notNull()
      .references(() => initiatives.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => profiles.id, {
      onDelete: "set null",
    }),
    kind: text("kind", { enum: ["volunteer", "donate", "champion"] }).notNull(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    note: text("note").notNull(),
    status: text("status", { enum: ["pending", "approved", "declined"] })
      .notNull()
      .default("pending"),
    createdAt: createdAt(),
  },
  (t) => [index("offers_initiative_idx").on(t.initiativeId)],
);

export const updates = pgTable("updates", {
  id: uuid("id").primaryKey().defaultRandom(),
  initiativeId: text("initiative_id")
    .notNull()
    .references(() => initiatives.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  createdAt: createdAt(),
});

export const resources = pgTable("resources", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  type: text("type", { enum: ["guide", "webinar", "toolkit"] }).notNull(),
  topic: text("topic").notNull(),
  description: text("description").notNull(),
  url: text("url").notNull().default(""),
  createdAt: createdAt(),
});

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    text: text("text").notNull(),
    href: text("href").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("notifications_user_idx").on(t.userId)],
);

export const auditLog = pgTable("audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: uuid("actor_id").references(() => profiles.id, {
    onDelete: "set null",
  }),
  action: text("action").notNull(),
  target: text("target").notNull(),
  createdAt: createdAt(),
});

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    message: text("message").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("messages_email_idx").on(sql`lower(${t.email})`, t.createdAt)],
);

export const attempts = pgTable(
  "attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("attempts_key_idx").on(t.key, t.createdAt)],
);

export const requestLog = pgTable(
  "request_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    createdAt: createdAt(),
    method: text("method").notNull(),
    path: text("path").notNull(),
    status: integer("status").notNull(),
    ip: text("ip"),
    userAgent: text("user_agent"),
    userId: uuid("user_id"),
  },
  (t) => [index("request_log_created_idx").on(t.createdAt)],
);

export const savedInitiatives = pgTable(
  "saved_initiatives",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    initiativeId: text("initiative_id")
      .notNull()
      .references(() => initiatives.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.userId, t.initiativeId] })],
);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
});

export const emailSuppressions = pgTable("email_suppressions", {
  email: text("email").primaryKey(),
  createdAt: createdAt(),
});

export const initiativeNeeds = pgTable(
  "initiative_needs",
  {
    initiativeId: text("initiative_id")
      .notNull()
      .references(() => initiatives.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    body: text("body").notNull(),
  },
  (t) => [primaryKey({ columns: [t.initiativeId, t.position] })],
);
