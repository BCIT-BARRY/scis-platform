import type {
  InitiativeType,
  OfferKind,
  ResourceTopic,
  ResourceType,
  Role,
} from "@/lib/domain/catalog";
import type { Stage, Thresholds } from "@/lib/domain/stages";

// Implementations only read and write rows; business rules live in lib/data/*.ts.

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  postalCode: string;
  emailUpdates: boolean;
  suspended: boolean;
  savedInitiativeIds: string[];
  passwordHash: string | null;
  createdAt: Date;
};

export type InitiativeStatus =
  "pending" | "published" | "rejected" | "archived";

export type Initiative = {
  id: string;
  name: string;
  type: InitiativeType;
  stage: Stage;
  status: InitiativeStatus;
  city: string;
  lat: number | null;
  lng: number | null;
  description: string;
  ownerId: string | null;
  proposer: { name: string; email: string };
  supporters: number;
  raisedCents: number;
  featured: boolean;
  advancementRequested: boolean;
  flagged: boolean;
  createdAt: Date;
};

export type Support = {
  id: string;
  initiativeId: string;
  userId: string | null;
  name: string;
  email: string;
  postalCode: string;
  createdAt: Date;
};

export type Contribution = {
  id: string;
  initiativeId: string;
  userId: string | null;
  name: string;
  email: string;
  amountCents: number;
  frequency: "once" | "monthly";
  stripeSessionId: string | null;
  stripeInvoiceId: string | null;
  stripeSubscriptionId: string | null;
  stripePaymentIntentId: string | null;
  refundedCents: number;
  receiptResentAt: Date | null;
  createdAt: Date;
};

export type StripeKey =
  "stripeSessionId" | "stripeInvoiceId" | "stripePaymentIntentId";

export type Offer = {
  id: string;
  initiativeId: string;
  userId: string | null;
  kind: OfferKind;
  name: string;
  email: string;
  note: string;
  status: "pending" | "approved" | "declined";
  createdAt: Date;
};

export type Update = {
  id: string;
  initiativeId: string;
  body: string;
  createdAt: Date;
};

export type RecentUpdate = Update & { initiativeName: string };

export type Resource = {
  id: string;
  title: string;
  type: ResourceType;
  topic: ResourceTopic;
  description: string;
  url: string;
  createdAt: Date;
};

export type Notification = {
  id: string;
  userId: string;
  text: string;
  href: string;
  createdAt: Date;
};

export type AuditEntry = {
  id: string;
  actorId: string | null;
  action: string;
  target: string;
  createdAt: Date;
};

export type RequestLogEntry = {
  id: string;
  createdAt: Date;
  method: string;
  path: string;
  status: number;
  ip: string | null;
  userAgent: string | null;
  userId: string | null;
};

export type RequestLogFilters = { pathPrefix?: string; statusClass?: number };

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: Date;
};

export type InitiativeFilters = {
  q?: string;
  type?: InitiativeType;
  stage?: Stage;
};

export type ResourceFilters = {
  q?: string;
  type?: ResourceType;
  topic?: ResourceTopic;
};

export type NewUser = {
  id?: string;
  name: string;
  email: string;
  role: Role;
  postalCode: string;
  passwordHash?: string | null;
};

export type NewContribution = Omit<
  Contribution,
  | "id"
  | "createdAt"
  | "refundedCents"
  | "receiptResentAt"
  | "stripePaymentIntentId"
> & { stripePaymentIntentId?: string | null };

export interface Repo {
  getUser(id: string): Promise<User | undefined>;
  findUserByEmail(email: string): Promise<User | undefined>;
  createUser(input: NewUser): Promise<User>;
  updateUser(
    id: string,
    patch: Partial<
      Pick<User, "name" | "postalCode" | "emailUpdates" | "passwordHash">
    >,
  ): Promise<void>;
  setUserAccess(
    id: string,
    patch: Partial<Pick<User, "role" | "suspended">>,
  ): Promise<void>;
  toggleSaved(userId: string, initiativeId: string): Promise<void>;
  userContacts(
    ids: string[],
  ): Promise<Pick<User, "id" | "email" | "emailUpdates">[]>;
  allUsers(): Promise<User[]>;
  usersByRole(role: Role): Promise<User[]>;
  // Lowercases the address. A repeat changes nothing.
  addAdminEmail(email: string): Promise<void>;
  // Invited addresses whose account has not finished joining as a Site Admin.
  pendingInvites(): Promise<string[]>;

  listInitiatives(filters?: InitiativeFilters): Promise<Initiative[]>;
  getInitiative(id: string): Promise<Initiative | undefined>;
  initiativesOwnedBy(userId: string): Promise<Initiative[]>;
  slugExists(slug: string): Promise<boolean>;
  createInitiative(initiative: Initiative): Promise<Initiative>;
  updateInitiative(
    id: string,
    patch: Partial<Omit<Initiative, "id" | "createdAt">>,
  ): Promise<void>;
  pendingProposals(): Promise<Initiative[]>;
  advancementRequests(): Promise<Initiative[]>;
  allInitiatives(): Promise<Initiative[]>;

  // One support per initiative and email address. Returns false for a repeat, which changes nothing.
  addSupport(
    support: Omit<Support, "id" | "createdAt">,
    countsAsSupporter: boolean,
  ): Promise<boolean>;
  supportsFor(initiativeId: string): Promise<Support[]>;
  supportsBy(userId: string): Promise<Support[]>;
  // Also adds the amount to the initiative's raisedCents in the same write.
  addContribution(contribution: NewContribution): Promise<Contribution>;
  getContribution(id: string): Promise<Contribution | undefined>;
  contributionByStripe(
    key: StripeKey,
    value: string,
  ): Promise<Contribution | undefined>;
  // Raises refundedCents to the given total and lowers raisedCents by the difference in one write.
  // Returns undefined when nothing changed, so repeats and stale events are no ops.
  refundContribution(
    id: string,
    refundedCents: number,
  ): Promise<{ contribution: Contribution; addedCents: number } | undefined>;
  // True for exactly one caller until the resend window has passed.
  claimReceiptResend(id: string, resentBefore: Date): Promise<boolean>;
  contributionsFor(initiativeId: string): Promise<Contribution[]>;
  contributionsBy(userId: string): Promise<Contribution[]>;
  addOffer(offer: Omit<Offer, "id" | "createdAt">): Promise<Offer>;
  getOffer(id: string): Promise<Offer | undefined>;
  offersFor(initiativeId: string): Promise<Offer[]>;
  offersBy(userId: string): Promise<Offer[]>;
  setOfferStatus(id: string, status: Offer["status"]): Promise<void>;
  addUpdate(initiativeId: string, body: string): Promise<Update>;
  updatesFor(initiativeId: string): Promise<Update[]>;
    // Organizer-written list shown on the public page. Empty means "use the default text".
  needsFor(initiativeId: string): Promise<string[]>;
  // Replaces the whole list, in order.
  setNeeds(initiativeId: string, needs: string[]): Promise<void>;
  recentUpdates(limit: number): Promise<RecentUpdate[]>;
  addNotification(
    notification: Omit<Notification, "id" | "createdAt">,
  ): Promise<void>;
  notificationsFor(userId: string): Promise<Notification[]>;

  addAudit(entry: Omit<AuditEntry, "id" | "createdAt">): Promise<void>;
  auditLog(limit: number): Promise<AuditEntry[]>;
  getThresholds(): Promise<Thresholds>;
  saveThresholds(thresholds: Thresholds): Promise<void>;
  listResources(filters?: ResourceFilters): Promise<Resource[]>;
  getResource(id: string): Promise<Resource | undefined>;
  addResource(resource: Omit<Resource, "id" | "createdAt">): Promise<Resource>;
  updateResource(
    id: string,
    patch: Omit<Resource, "id" | "createdAt">,
  ): Promise<void>;
  removeResource(id: string): Promise<void>;
  saveContactMessage(
    message: Omit<ContactMessage, "id" | "createdAt">,
  ): Promise<ContactMessage>;
  countMessagesSince(email: string, since: Date): Promise<number>;
  countAttempts(key: string, since: Date): Promise<number>;
  // Also drops attempts older than a day so the table stays small.
  addAttempt(key: string): Promise<string>;
  removeAttempt(id: string): Promise<void>;
  // Also drops entries older than 30 days.
  addRequestLog(
    entry: Omit<RequestLogEntry, "id" | "createdAt">,
  ): Promise<void>;
  listRequestLog(
    filters: RequestLogFilters,
    limit: number,
  ): Promise<RequestLogEntry[]>;
  suppressEmail(email: string): Promise<void>;
  suppressedEmails(emails: string[]): Promise<Set<string>>;
}

export const ATTEMPT_RETENTION_MS = 24 * 60 * 60 * 1000;
export const REQUEST_LOG_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

export function matchesQuery(q: string | undefined, ...fields: string[]) {
  if (!q) return true;
  const needle = q.trim().toLowerCase();
  return fields.some((field) => field.toLowerCase().includes(needle));
}

export function isUniqueViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const { code, cause } = error as { code?: unknown; cause?: unknown };
  return code === "23505" || (cause !== undefined && isUniqueViolation(cause));
}

export const byRecent = <T extends { createdAt: Date }>(a: T, b: T) =>
  b.createdAt.getTime() - a.createdAt.getTime();
