ALTER TABLE "contributions" ADD COLUMN "stripe_payment_intent_id" text;--> statement-breakpoint
ALTER TABLE "contributions" ADD COLUMN "refunded_cents" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "contributions" ADD COLUMN "receipt_resent_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "contributions_payment_intent_idx" ON "contributions" USING btree ("stripe_payment_intent_id");