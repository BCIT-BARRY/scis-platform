import {
  and,
  desc,
  eq,
  gt,
  gte,
  ilike,
  inArray,
  isNull,
  lt,
  ne,
  or,
  sql,
} from "drizzle-orm";
import { db as connect } from "@/lib/db/client";
import * as t from "@/lib/db/schema";
import { DEFAULT_THRESHOLDS, type Thresholds } from "@/lib/domain/stages";
import { INITIATIVE_TYPE_LABEL, INITIATIVE_TYPES } from "@/lib/domain/catalog";
import {
  ATTEMPT_RETENTION_MS,
  REQUEST_LOG_RETENTION_MS,
  matchesQuery,
  type Initiative,
  type Repo,
  type User,
} from "./repo";

type ProfileRow = typeof t.profiles.$inferSelect;
type InitiativeRow = typeof t.initiatives.$inferSelect;

export const likePattern = (q: string) =>
  `%${q
    .replaceAll("\0", "")
    .trim()
    .replace(/[\\%_]/g, "\\$&")}%`;

export function postgresRepo(): Repo {
  const db = connect();

  async function toUser(row: ProfileRow): Promise<User> {
    const saved = await db
      .select({ id: t.savedInitiatives.initiativeId })
      .from(t.savedInitiatives)
      .where(eq(t.savedInitiatives.userId, row.id));
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      postalCode: row.postalCode,
      emailUpdates: row.emailUpdates,
      suspended: row.suspended,
      savedInitiativeIds: saved.map((s) => s.id),
      passwordHash: row.passwordHash,
      createdAt: row.createdAt,
    };
  }

  const toInitiative = (row: InitiativeRow): Initiative => ({
    id: row.id,
    name: row.name,
    type: row.type,
    stage: row.stage,
    status: row.status,
    city: row.city,
    lat: row.lat,
    lng: row.lng,
    description: row.description,
    ownerId: row.ownerId,
    proposer: { name: row.proposerName, email: row.proposerEmail },
    supporters: row.supporters,
    raisedCents: row.raisedCents,
    featured: row.featured,
    advancementRequested: row.advancementRequested,
    flagged: row.flagged,
    createdAt: row.createdAt,
  });

  const fromInitiative = (i: Partial<Omit<Initiative, "id" | "createdAt">>) => {
    const { proposer, ...rest } = i;
    return {
      ...rest,
      ...(proposer
        ? { proposerName: proposer.name, proposerEmail: proposer.email }
        : {}),
    };
  };

  const initiativeQuery = (q?: string) => {
    const pattern = q && likePattern(q);
    const typeLabels = INITIATIVE_TYPES.filter((type) =>
      matchesQuery(q, INITIATIVE_TYPE_LABEL[type]),
    );
    return pattern
      ? or(
          ilike(t.initiatives.name, pattern),
          ilike(t.initiatives.city, pattern),
          typeLabels.length
            ? inArray(t.initiatives.type, typeLabels)
            : undefined,
        )
      : undefined;
  };

  const stripeColumn = {
    stripeSessionId: t.contributions.stripeSessionId,
    stripeInvoiceId: t.contributions.stripeInvoiceId,
    stripePaymentIntentId: t.contributions.stripePaymentIntentId,
  };

  return {
    async getUser(id) {
      const [row] = await db
        .select()
        .from(t.profiles)
        .where(eq(t.profiles.id, id));
      return row && toUser(row);
    },
    async findUserByEmail(email) {
      const [row] = await db
        .select()
        .from(t.profiles)
        .where(eq(t.profiles.email, email.toLowerCase()));
      return row && toUser(row);
    },
    async createUser(input) {
      const [row] = await db
        .insert(t.profiles)
        .values({
          ...(input.id ? { id: input.id } : {}),
          name: input.name,
          email: input.email.toLowerCase(),
          role: input.role,
          postalCode: input.postalCode,
          passwordHash: input.passwordHash ?? null,
        })
        .returning();
      return toUser(row);
    },
    async updateUser(id, patch) {
      if (Object.keys(patch).length === 0) return;
      await db.update(t.profiles).set(patch).where(eq(t.profiles.id, id));
    },
    async setUserAccess(id, patch) {
      if (Object.keys(patch).length === 0) return;
      await db.update(t.profiles).set(patch).where(eq(t.profiles.id, id));
    },
    async toggleSaved(userId, initiativeId) {
      const deleted = await db
        .delete(t.savedInitiatives)
        .where(
          and(
            eq(t.savedInitiatives.userId, userId),
            eq(t.savedInitiatives.initiativeId, initiativeId),
          ),
        )
        .returning();
      if (deleted.length === 0) {
        await db.insert(t.savedInitiatives).values({ userId, initiativeId });
      }
    },
    async userContacts(ids) {
      if (ids.length === 0) return [];
      return db
        .select({
          id: t.profiles.id,
          email: t.profiles.email,
          emailUpdates: t.profiles.emailUpdates,
        })
        .from(t.profiles)
        .where(inArray(t.profiles.id, ids));
    },
    async allUsers() {
      const rows = await db
        .select()
        .from(t.profiles)
        .orderBy(desc(t.profiles.createdAt));
      return Promise.all(rows.map(toUser));
    },
    async usersByRole(role) {
      const rows = await db
        .select()
        .from(t.profiles)
        .where(eq(t.profiles.role, role));
      return Promise.all(rows.map(toUser));
    },
    async addAdminEmail(email) {
      await db.execute(
        sql`INSERT INTO admin_emails (email) VALUES (${email.toLowerCase()}) ON CONFLICT DO NOTHING`,
      );
    },
    async pendingInvites() {
      const rows = await db.execute<{ email: string }>(
        sql`SELECT a.email FROM admin_emails a JOIN profiles p ON p.email = a.email WHERE p.role <> 'admin'`,
      );
      return rows.map((row) => row.email);
    },

    async listInitiatives(filters = {}) {
      const rows = await db
        .select()
        .from(t.initiatives)
        .where(
          and(
            eq(t.initiatives.status, "published"),
            filters.type ? eq(t.initiatives.type, filters.type) : undefined,
            filters.stage ? eq(t.initiatives.stage, filters.stage) : undefined,
            initiativeQuery(filters.q),
          ),
        )
        .orderBy(desc(t.initiatives.featured), t.initiatives.name);
      return rows.map(toInitiative);
    },
    async getInitiative(id) {
      const [row] = await db
        .select()
        .from(t.initiatives)
        .where(eq(t.initiatives.id, id));
      return row && toInitiative(row);
    },
    async initiativesOwnedBy(userId) {
      const rows = await db
        .select()
        .from(t.initiatives)
        .where(
          and(
            eq(t.initiatives.ownerId, userId),
            ne(t.initiatives.status, "rejected"),
          ),
        )
        .orderBy(desc(t.initiatives.createdAt));
      return rows.map(toInitiative);
    },
    async slugExists(slug) {
      const [row] = await db
        .select({ id: t.initiatives.id })
        .from(t.initiatives)
        .where(eq(t.initiatives.id, slug));
      return Boolean(row);
    },
    async createInitiative(initiative) {
      const { createdAt, ...fields } = initiative;
      void createdAt;
      const [row] = await db
        .insert(t.initiatives)
        .values({
          id: initiative.id,
          ...fromInitiative(fields),
        } as typeof t.initiatives.$inferInsert)
        .returning();
      return toInitiative(row);
    },
    async updateInitiative(id, patch) {
      const values = fromInitiative(patch);
      if (Object.keys(values).length === 0) return;
      await db
        .update(t.initiatives)
        .set(values)
        .where(eq(t.initiatives.id, id));
    },
    async pendingProposals() {
      const rows = await db
        .select()
        .from(t.initiatives)
        .where(eq(t.initiatives.status, "pending"))
        .orderBy(desc(t.initiatives.createdAt));
      return rows.map(toInitiative);
    },
    async advancementRequests() {
      const rows = await db
        .select()
        .from(t.initiatives)
        .where(
          and(
            eq(t.initiatives.status, "published"),
            eq(t.initiatives.advancementRequested, true),
          ),
        );
      return rows.map(toInitiative);
    },
    async allInitiatives() {
      const rows = await db
        .select()
        .from(t.initiatives)
        .where(ne(t.initiatives.status, "pending"))
        .orderBy(desc(t.initiatives.createdAt));
      return rows.map(toInitiative);
    },

    async addSupport(support, countsAsSupporter) {
      return db.transaction(async (tx) => {
        const inserted = await tx
          .insert(t.supports)
          .values(support)
          .onConflictDoNothing()
          .returning({ id: t.supports.id });
        if (inserted.length === 0) return false;
        if (countsAsSupporter) {
          await tx
            .update(t.initiatives)
            .set({ supporters: sql`${t.initiatives.supporters} + 1` })
            .where(eq(t.initiatives.id, support.initiativeId));
        }
        return true;
      });
    },
    async supportsFor(initiativeId) {
      return db
        .select()
        .from(t.supports)
        .where(eq(t.supports.initiativeId, initiativeId));
    },
    async supportsBy(userId) {
      return db.select().from(t.supports).where(eq(t.supports.userId, userId));
    },
    async addContribution(contribution) {
      return db.transaction(async (tx) => {
        const [row] = await tx
          .insert(t.contributions)
          .values(contribution)
          .returning();
        await tx
          .update(t.initiatives)
          .set({
            raisedCents: sql`${t.initiatives.raisedCents} + ${row.amountCents}`,
          })
          .where(eq(t.initiatives.id, row.initiativeId));
        return row;
      });
    },
    async getContribution(id) {
      const [row] = await db
        .select()
        .from(t.contributions)
        .where(eq(t.contributions.id, id));
      return row;
    },
    async contributionByStripe(key, value) {
      const [row] = await db
        .select()
        .from(t.contributions)
        .where(eq(stripeColumn[key], value));
      return row;
    },
    async refundContribution(id, refundedCents) {
      return db.transaction(async (tx) => {
        const [row] = await tx
          .select()
          .from(t.contributions)
          .where(eq(t.contributions.id, id))
          .for("update");
        if (!row) return;
        const total = Math.min(refundedCents, row.amountCents);
        if (total <= row.refundedCents) return;
        const addedCents = total - row.refundedCents;
        await tx
          .update(t.contributions)
          .set({ refundedCents: total })
          .where(eq(t.contributions.id, id));
        await tx
          .update(t.initiatives)
          .set({
            raisedCents: sql`${t.initiatives.raisedCents} - ${addedCents}`,
          })
          .where(eq(t.initiatives.id, row.initiativeId));
        return { contribution: { ...row, refundedCents: total }, addedCents };
      });
    },
    async claimReceiptResend(id, resentBefore) {
      const claimed = await db
        .update(t.contributions)
        .set({ receiptResentAt: new Date() })
        .where(
          and(
            eq(t.contributions.id, id),
            or(
              isNull(t.contributions.receiptResentAt),
              lt(t.contributions.receiptResentAt, resentBefore),
            ),
          ),
        )
        .returning({ id: t.contributions.id });
      return claimed.length > 0;
    },
    async contributionsFor(initiativeId) {
      return db
        .select()
        .from(t.contributions)
        .where(eq(t.contributions.initiativeId, initiativeId))
        .orderBy(desc(t.contributions.createdAt));
    },
    async contributionsBy(userId) {
      return db
        .select()
        .from(t.contributions)
        .where(eq(t.contributions.userId, userId))
        .orderBy(desc(t.contributions.createdAt));
    },
    async addOffer(offer) {
      const [row] = await db.insert(t.offers).values(offer).returning();
      return row;
    },
    async getOffer(id) {
      const [row] = await db.select().from(t.offers).where(eq(t.offers.id, id));
      return row;
    },
    async offersFor(initiativeId) {
      return db
        .select()
        .from(t.offers)
        .where(eq(t.offers.initiativeId, initiativeId))
        .orderBy(desc(t.offers.createdAt));
    },
    async offersBy(userId) {
      return db
        .select()
        .from(t.offers)
        .where(eq(t.offers.userId, userId))
        .orderBy(desc(t.offers.createdAt));
    },
    async setOfferStatus(id, status) {
      await db.update(t.offers).set({ status }).where(eq(t.offers.id, id));
    },
    async addUpdate(initiativeId, body) {
      const [row] = await db
        .insert(t.updates)
        .values({ initiativeId, body })
        .returning();
      return row;
    },
    async updatesFor(initiativeId) {
      return db
        .select()
        .from(t.updates)
        .where(eq(t.updates.initiativeId, initiativeId))
        .orderBy(desc(t.updates.createdAt));
    },
    async needsFor(initiativeId) {
      const rows = await db
        .select({ body: t.initiativeNeeds.body })
        .from(t.initiativeNeeds)
        .where(eq(t.initiativeNeeds.initiativeId, initiativeId))
        .orderBy(t.initiativeNeeds.position);
      return rows.map((r) => r.body);
    },
    async setNeeds(initiativeId, needs) {
      await db.transaction(async (tx) => {
        await tx
          .delete(t.initiativeNeeds)
          .where(eq(t.initiativeNeeds.initiativeId, initiativeId));
        if (needs.length > 0) {
          await tx
            .insert(t.initiativeNeeds)
            .values(
              needs.map((body, position) => ({ initiativeId, position, body })),
            );
        }
      });
    },
    async recentUpdates(limit) {
      const rows = await db
        .select({ update: t.updates, initiativeName: t.initiatives.name })
        .from(t.updates)
        .innerJoin(t.initiatives, eq(t.initiatives.id, t.updates.initiativeId))
        .where(eq(t.initiatives.status, "published"))
        .orderBy(desc(t.updates.createdAt))
        .limit(limit);
      return rows.map((r) => ({
        ...r.update,
        initiativeName: r.initiativeName,
      }));
    },
    async addNotification(notification) {
      await db.insert(t.notifications).values(notification);
    },
    async notificationsFor(userId) {
      return db
        .select()
        .from(t.notifications)
        .where(eq(t.notifications.userId, userId))
        .orderBy(desc(t.notifications.createdAt));
    },

    async addAudit(entry) {
      await db.insert(t.auditLog).values(entry);
    },
    async auditLog(limit) {
      return db
        .select()
        .from(t.auditLog)
        .orderBy(desc(t.auditLog.createdAt))
        .limit(limit);
    },
    async getThresholds() {
      const [row] = await db
        .select()
        .from(t.settings)
        .where(eq(t.settings.key, "thresholds"));
      return (
        (row?.value as Thresholds | undefined) ?? { ...DEFAULT_THRESHOLDS }
      );
    },
    async saveThresholds(thresholds) {
      await db
        .insert(t.settings)
        .values({ key: "thresholds", value: thresholds })
        .onConflictDoUpdate({
          target: t.settings.key,
          set: { value: thresholds },
        });
    },
    async listResources(filters = {}) {
      const pattern = filters.q?.trim() ? likePattern(filters.q) : undefined;
      const rows = await db
        .select()
        .from(t.resources)
        .where(
          and(
            filters.type ? eq(t.resources.type, filters.type) : undefined,
            filters.topic ? eq(t.resources.topic, filters.topic) : undefined,
            pattern
              ? or(
                  ilike(t.resources.title, pattern),
                  ilike(t.resources.description, pattern),
                  ilike(t.resources.topic, pattern),
                  ilike(t.resources.type, pattern),
                )
              : undefined,
          ),
        )
        .orderBy(desc(t.resources.createdAt));
      return rows as Awaited<ReturnType<Repo["listResources"]>>;
    },
    async getResource(id) {
      const [row] = await db
        .select()
        .from(t.resources)
        .where(eq(t.resources.id, id));
      return row as Awaited<ReturnType<Repo["getResource"]>>;
    },
    async addResource(resource) {
      const [row] = await db.insert(t.resources).values(resource).returning();
      return row as Awaited<ReturnType<Repo["addResource"]>>;
    },
    async updateResource(id, patch) {
      await db.update(t.resources).set(patch).where(eq(t.resources.id, id));
    },
    async removeResource(id) {
      await db.delete(t.resources).where(eq(t.resources.id, id));
    },
    async saveContactMessage(message) {
      const [row] = await db.insert(t.messages).values(message).returning();
      return row;
    },
    async countMessagesSince(email, since) {
      const [row] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(t.messages)
        .where(
          and(
            sql`lower(${t.messages.email}) = lower(${email})`,
            gt(t.messages.createdAt, since),
          ),
        );
      return row.count;
    },
    async countAttempts(key, since) {
      const [row] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(t.attempts)
        .where(and(eq(t.attempts.key, key), gt(t.attempts.createdAt, since)));
      return row.count;
    },
    async addAttempt(key) {
      const [row] = await db
        .insert(t.attempts)
        .values({ key })
        .returning({ id: t.attempts.id });
      await db
        .delete(t.attempts)
        .where(
          lt(t.attempts.createdAt, new Date(Date.now() - ATTEMPT_RETENTION_MS)),
        );
      return row.id;
    },
    async addRequestLog(entry) {
      await db.insert(t.requestLog).values(entry);
      await db
        .delete(t.requestLog)
        .where(
          lt(
            t.requestLog.createdAt,
            new Date(Date.now() - REQUEST_LOG_RETENTION_MS),
          ),
        );
    },
    async listRequestLog({ pathPrefix, statusClass }, limit) {
      return db
        .select()
        .from(t.requestLog)
        .where(
          and(
            pathPrefix
              ? sql`starts_with(${t.requestLog.path}, ${pathPrefix})`
              : undefined,
            statusClass
              ? and(
                  gte(t.requestLog.status, statusClass * 100),
                  lt(t.requestLog.status, statusClass * 100 + 100),
                )
              : undefined,
          ),
        )
        .orderBy(desc(t.requestLog.createdAt))
        .limit(limit);
    },
    async removeAttempt(id) {
      await db.delete(t.attempts).where(eq(t.attempts.id, id));
    },
    async suppressEmail(email) {
      await db
        .insert(t.emailSuppressions)
        .values({ email: email.toLowerCase() })
        .onConflictDoNothing();
    },
    async suppressedEmails(emails) {
      if (emails.length === 0) return new Set();
      const rows = await db
        .select({ email: t.emailSuppressions.email })
        .from(t.emailSuppressions)
        .where(
          inArray(
            t.emailSuppressions.email,
            emails.map((e) => e.toLowerCase()),
          ),
        );
      return new Set(rows.map((row) => row.email));
    },
  };
}

export const idsIn = inArray;
