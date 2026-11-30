import {
  INITIATIVE_TYPE_LABEL,
  RESOURCE_TYPE_LABEL,
} from "@/lib/domain/catalog";
import { DEFAULT_THRESHOLDS, type Thresholds } from "@/lib/domain/stages";
import {
  ATTEMPT_RETENTION_MS,
  REQUEST_LOG_RETENTION_MS,
  byRecent,
  matchesQuery,
  type AuditEntry,
  type ContactMessage,
  type Contribution,
  type Initiative,
  type Notification,
  type Offer,
  type Repo,
  type RequestLogEntry,
  type Resource,
  type Support,
  type Update,
  type User,
} from "./repo";

export type MemoryDb = {
  users: User[];
  initiatives: Initiative[];
  supports: Support[];
  contributions: Contribution[];
  offers: Offer[];
  updates: Update[];
  resources: Resource[];
  notifications: Notification[];
  audit: AuditEntry[];
  adminEmails: string[];
  messages: ContactMessage[];
  attempts: { id: string; key: string; createdAt: Date }[];
  requestLog: RequestLogEntry[];
  suppressions: Set<string>;
  thresholds: Thresholds;
  needs: Record<string, string[]>;
};

export const emptyDb = (): MemoryDb => ({
  users: [],
  initiatives: [],
  supports: [],
  contributions: [],
  offers: [],
  updates: [],
  resources: [],
  notifications: [],
  audit: [],
  adminEmails: [],
  messages: [],
  attempts: [],
  requestLog: [],
  suppressions: new Set(),
  thresholds: { ...DEFAULT_THRESHOLDS },
  needs: {},
});

const id = () => crypto.randomUUID();
const isListed = (i: Initiative) => i.status === "published";

export function memoryRepo(db: MemoryDb): Repo {
  const user = (userId: string) => db.users.find((u) => u.id === userId);
  const initiative = (initiativeId: string) =>
    db.initiatives.find((i) => i.id === initiativeId);

  return {
    async getUser(userId) {
      return user(userId);
    },
    async findUserByEmail(email) {
      return db.users.find((u) => u.email === email.toLowerCase());
    },
    async createUser(input) {
      if (db.users.some((u) => u.email === input.email.toLowerCase())) {
        throw new Error("Email is already registered");
      }
      const created: User = {
        id: input.id ?? id(),
        name: input.name,
        email: input.email.toLowerCase(),
        role: input.role,
        postalCode: input.postalCode,
        emailUpdates: true,
        suspended: false,
        savedInitiativeIds: [],
        passwordHash: input.passwordHash ?? null,
        createdAt: new Date(),
      };
      db.users.push(created);
      return created;
    },
    async updateUser(userId, patch) {
      const target = user(userId);
      if (target) Object.assign(target, patch);
    },
    async setUserAccess(userId, patch) {
      const target = user(userId);
      if (target) Object.assign(target, patch);
    },
    async toggleSaved(userId, initiativeId) {
      const target = user(userId);
      if (!target) return;
      target.savedInitiativeIds = target.savedInitiativeIds.includes(
        initiativeId,
      )
        ? target.savedInitiativeIds.filter((i) => i !== initiativeId)
        : [...target.savedInitiativeIds, initiativeId];
    },
    async userContacts(ids) {
      return db.users
        .filter((u) => ids.includes(u.id))
        .map(({ id, email, emailUpdates }) => ({ id, email, emailUpdates }));
    },
    async allUsers() {
      return db.users.toSorted(byRecent);
    },
    async usersByRole(role) {
      return db.users.filter((u) => u.role === role);
    },
    async addAdminEmail(email) {
      const address = email.toLowerCase();
      if (!db.adminEmails.includes(address)) db.adminEmails.push(address);
    },
    async pendingInvites() {
      return db.adminEmails.filter((address) =>
        db.users.some((u) => u.email === address && u.passwordHash === null),
      );
    },

    async listInitiatives(filters = {}) {
      return db.initiatives
        .filter(isListed)
        .filter((i) => !filters.type || i.type === filters.type)
        .filter((i) => !filters.stage || i.stage === filters.stage)
        .filter((i) =>
          matchesQuery(
            filters.q,
            i.name,
            i.city,
            INITIATIVE_TYPE_LABEL[i.type],
          ),
        )
        .toSorted(
          (a, b) =>
            Number(b.featured) - Number(a.featured) ||
            a.name.localeCompare(b.name),
        );
    },
    async getInitiative(initiativeId) {
      return initiative(initiativeId);
    },
    async initiativesOwnedBy(userId) {
      return db.initiatives
        .filter((i) => i.ownerId === userId && i.status !== "rejected")
        .toSorted(byRecent);
    },
    async slugExists(slug) {
      return db.initiatives.some((i) => i.id === slug);
    },
    async createInitiative(created) {
      db.initiatives.push(created);
      return created;
    },
    async updateInitiative(initiativeId, patch) {
      const target = initiative(initiativeId);
      if (target) Object.assign(target, patch);
    },
    async pendingProposals() {
      return db.initiatives
        .filter((i) => i.status === "pending")
        .toSorted(byRecent);
    },
    async advancementRequests() {
      return db.initiatives.filter(
        (i) => i.status === "published" && i.advancementRequested,
      );
    },
    async allInitiatives() {
      return db.initiatives
        .filter((i) => i.status !== "pending")
        .toSorted(byRecent);
    },

    async addSupport(support, countsAsSupporter) {
      const email = support.email.toLowerCase();
      const repeat = db.supports.some(
        (s) =>
          s.initiativeId === support.initiativeId &&
          s.email.toLowerCase() === email,
      );
      if (repeat) return false;
      db.supports.push({ id: id(), createdAt: new Date(), ...support });
      const target = initiative(support.initiativeId);
      if (target && countsAsSupporter) target.supporters += 1;
      return true;
    },
    async supportsFor(initiativeId) {
      return db.supports.filter((s) => s.initiativeId === initiativeId);
    },
    async supportsBy(userId) {
      return db.supports.filter((s) => s.userId === userId);
    },
    async addContribution(contribution) {
      const recorded = (["stripeSessionId", "stripeInvoiceId"] as const).some(
        (key) =>
          contribution[key] &&
          db.contributions.some((c) => c[key] === contribution[key]),
      );
      if (recorded) {
        throw Object.assign(new Error("Stripe payment is already recorded"), {
          code: "23505",
        });
      }
      const created: Contribution = {
        id: id(),
        createdAt: new Date(),
        stripePaymentIntentId: null,
        refundedCents: 0,
        receiptResentAt: null,
        ...contribution,
      };
      db.contributions.push(created);
      const target = initiative(created.initiativeId);
      if (target) target.raisedCents += created.amountCents;
      return created;
    },
    async getContribution(contributionId) {
      return db.contributions.find((c) => c.id === contributionId);
    },
    async contributionByStripe(key, value) {
      return db.contributions.find((c) => c[key] === value);
    },
    async refundContribution(contributionId, refundedCents) {
      const found = db.contributions.find((c) => c.id === contributionId);
      if (!found) return;
      const total = Math.min(refundedCents, found.amountCents);
      if (total <= found.refundedCents) return;
      const addedCents = total - found.refundedCents;
      found.refundedCents = total;
      const target = initiative(found.initiativeId);
      if (target) target.raisedCents -= addedCents;
      return { contribution: found, addedCents };
    },
    async claimReceiptResend(contributionId, resentBefore) {
      const found = db.contributions.find((c) => c.id === contributionId);
      if (!found) return false;
      if (found.receiptResentAt && found.receiptResentAt > resentBefore)
        return false;
      found.receiptResentAt = new Date();
      return true;
    },
    async contributionsFor(initiativeId) {
      return db.contributions
        .filter((c) => c.initiativeId === initiativeId)
        .toSorted(byRecent);
    },
    async contributionsBy(userId) {
      return db.contributions
        .filter((c) => c.userId === userId)
        .toSorted(byRecent);
    },
    async addOffer(offer) {
      const created = { id: id(), createdAt: new Date(), ...offer };
      db.offers.push(created);
      return created;
    },
    async getOffer(offerId) {
      return db.offers.find((o) => o.id === offerId);
    },
    async offersFor(initiativeId) {
      return db.offers
        .filter((o) => o.initiativeId === initiativeId)
        .toSorted(byRecent);
    },
    async offersBy(userId) {
      return db.offers.filter((o) => o.userId === userId).toSorted(byRecent);
    },
    async setOfferStatus(offerId, status) {
      const target = db.offers.find((o) => o.id === offerId);
      if (target) target.status = status;
    },
    async addUpdate(initiativeId, body) {
      const created = { id: id(), initiativeId, body, createdAt: new Date() };
      db.updates.push(created);
      return created;
    },
    async updatesFor(initiativeId) {
      return db.updates
        .filter((u) => u.initiativeId === initiativeId)
        .toSorted(byRecent);
    },
    async needsFor(initiativeId) {
      return [...(db.needs[initiativeId] ?? [])];
    },
    async setNeeds(initiativeId, needs) {
      db.needs[initiativeId] = [...needs];
    },
    async recentUpdates(limit) {
      return db.updates
        .flatMap((u) => {
          const owner = initiative(u.initiativeId);
          return owner && isListed(owner)
            ? [{ ...u, initiativeName: owner.name }]
            : [];
        })
        .toSorted(byRecent)
        .slice(0, limit);
    },
    async addNotification(notification) {
      db.notifications.push({
        id: id(),
        createdAt: new Date(),
        ...notification,
      });
    },
    async notificationsFor(userId) {
      return db.notifications
        .filter((n) => n.userId === userId)
        .toSorted(byRecent);
    },

    async addAudit(entry) {
      db.audit.push({ id: id(), createdAt: new Date(), ...entry });
    },
    async auditLog(limit) {
      return db.audit.toReversed().toSorted(byRecent).slice(0, limit);
    },
    async getThresholds() {
      return db.thresholds;
    },
    async saveThresholds(thresholds) {
      db.thresholds = thresholds;
    },
    async listResources(filters = {}) {
      return db.resources
        .filter((r) => !filters.type || r.type === filters.type)
        .filter((r) => !filters.topic || r.topic === filters.topic)
        .filter((r) =>
          matchesQuery(
            filters.q,
            r.title,
            r.description,
            r.topic,
            RESOURCE_TYPE_LABEL[r.type],
          ),
        )
        .toSorted(byRecent);
    },
    async getResource(resourceId) {
      return db.resources.find((r) => r.id === resourceId);
    },
    async addResource(resource) {
      const created = { id: id(), createdAt: new Date(), ...resource };
      db.resources.push(created);
      return created;
    },
    async updateResource(resourceId, patch) {
      const target = db.resources.find((r) => r.id === resourceId);
      if (target) Object.assign(target, patch);
    },
    async removeResource(resourceId) {
      db.resources = db.resources.filter((r) => r.id !== resourceId);
    },
    async saveContactMessage(message) {
      const created = { id: id(), createdAt: new Date(), ...message };
      db.messages.push(created);
      return created;
    },
    async countMessagesSince(email, since) {
      return db.messages.filter(
        (m) =>
          m.email.toLowerCase() === email.toLowerCase() && m.createdAt > since,
      ).length;
    },
    async countAttempts(key, since) {
      return db.attempts.filter((a) => a.key === key && a.createdAt > since)
        .length;
    },
    async addAttempt(key) {
      const cutoff = Date.now() - ATTEMPT_RETENTION_MS;
      db.attempts = db.attempts.filter((a) => a.createdAt.getTime() > cutoff);
      const attempt = { id: id(), key, createdAt: new Date() };
      db.attempts.push(attempt);
      return attempt.id;
    },
    async addRequestLog(entry) {
      const cutoff = Date.now() - REQUEST_LOG_RETENTION_MS;
      db.requestLog = db.requestLog.filter(
        (r) => r.createdAt.getTime() > cutoff,
      );
      db.requestLog.push({ ...entry, id: id(), createdAt: new Date() });
    },
    async listRequestLog({ pathPrefix, statusClass }, limit) {
      return db.requestLog
        .filter(
          (r) =>
            (!pathPrefix || r.path.startsWith(pathPrefix)) &&
            (!statusClass || Math.floor(r.status / 100) === statusClass),
        )
        .toReversed()
        .toSorted(byRecent)
        .slice(0, limit);
    },
    async removeAttempt(attemptId) {
      db.attempts = db.attempts.filter((a) => a.id !== attemptId);
    },
    async suppressEmail(email) {
      db.suppressions.add(email.toLowerCase());
    },
    async suppressedEmails(emails) {
      return new Set(
        emails
          .map((e) => e.toLowerCase())
          .filter((e) => db.suppressions.has(e)),
      );
    },
  };
}
