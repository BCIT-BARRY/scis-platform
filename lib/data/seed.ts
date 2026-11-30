import { DEFAULT_THRESHOLDS } from "@/lib/domain/stages";
import { hashPassword } from "@/lib/password";
import type { MemoryDb } from "./memory";
import type { Contribution, Initiative, User } from "./repo";

// Sample data only, never loaded in production.
const date = (iso: string) => new Date(`${iso}T12:00:00-07:00`);

export const SAMPLE_PASSWORD = "sample-password";
const samplePasswordHash = hashPassword(SAMPLE_PASSWORD);

function user(
  id: string,
  name: string,
  email: string,
  role: User["role"],
  _persona: string,
  postalCode = "",
): User {
  return {
    id,
    name,
    email,
    role,
    postalCode,
    emailUpdates: true,
    suspended: false,
    savedInitiativeIds: [],
    passwordHash: samplePasswordHash,
    createdAt: date("2026-06-01"),
  };
}

const contribution = (
  fields: Omit<
    Contribution,
    | "stripeSessionId"
    | "stripeInvoiceId"
    | "stripeSubscriptionId"
    | "stripePaymentIntentId"
    | "refundedCents"
    | "receiptResentAt"
  >,
): Contribution => ({
  stripePaymentIntentId: null,
  refundedCents: 0,
  receiptResentAt: null,
  stripeSessionId: null,
  stripeInvoiceId: null,
  stripeSubscriptionId: null,
  ...fields,
});

function initiative(
  fields: Pick<
    Initiative,
    | "id"
    | "name"
    | "type"
    | "stage"
    | "city"
    | "lat"
    | "lng"
    | "supporters"
    | "description"
  > &
    Partial<Initiative> & { raised: number },
): Initiative {
  const { raised, ...rest } = fields;
  return {
    status: "published",
    ownerId: null,
    proposer: { name: "SCIS sample data", email: "sample@example.org" },
    raisedCents: raised * 100,
    featured: false,
    advancementRequested: false,
    flagged: false,
    createdAt: date("2026-05-01"),
    ...rest,
  };
}

export function sampleDb(): MemoryDb {
  return {
    thresholds: { ...DEFAULT_THRESHOLDS },
    users: [
      user(
        "jamie",
        "Jamie Chen",
        "jamie@example.com",
        "supporter",
        "The Neighbour. A resident who backs initiatives near them. Has supported Fernwood Tool Library and chipped in $25.",
        "V8T 1A1",
      ),
      user(
        "priya",
        "Priya Nair",
        "priya@example.com",
        "organizer",
        "The Starter. Proposed the Saanich Repair Café and is two names short of the fifty needed to advance.",
      ),
      user(
        "marcus",
        "Marcus Webb",
        "marcus@example.com",
        "organizer",
        "The Operator. Coordinates the Westshore Makerspace, open and running, with volunteer offers waiting and funds coming in.",
      ),
      user(
        "admin",
        "SCIS Admin",
        "admin@scis-platforms.com",
        "admin",
        "The Steward. SCIS staff. Reviews new proposals, verifies stage advancement, and manages the resource library.",
      ),
    ],
    initiatives: [
      initiative({
        id: "fernwood-tool-library",
        name: "Fernwood Tool Library",
        type: "tool",
        stage: "forming",
        city: "Victoria, BC",
        lat: 48.4318,
        lng: -123.346,
        supporters: 186,
        raised: 2140,
        featured: true,
        description:
          "A neighbourhood tool library for the Fernwood and Oaklands communities. Borrow drills, ladders, and garden gear instead of buying tools you use twice a year. A volunteer committee is forming now and looking for its first champions.",
      }),
      initiative({
        id: "saanich-repair-cafe",
        name: "Saanich Repair Café",
        type: "repair",
        stage: "interest",
        city: "Saanich, BC",
        lat: 48.484,
        lng: -123.381,
        supporters: 48,
        raised: 380,
        featured: true,
        ownerId: "priya",
        proposer: { name: "Priya Nair", email: "priya@example.com" },
        description:
          "A monthly pop up where neighbours bring broken lamps, bikes, and small appliances to fix together with volunteer menders. Gathering early interest to confirm a host venue.",
      }),
      initiative({
        id: "westshore-makerspace",
        name: "Westshore Makerspace",
        type: "maker",
        stage: "active",
        city: "Langford, BC",
        lat: 48.45,
        lng: -123.505,
        supporters: 0,
        raised: 12650,
        featured: true,
        ownerId: "marcus",
        proposer: { name: "Marcus Webb", email: "marcus@example.com" },
        description:
          "A shared workshop with 3D printers, a laser cutter, woodworking tools, and electronics benches. Open and running, now working toward long term funding.",
      }),
      initiative({
        id: "cook-street-library-of-things",
        name: "Cook Street Library of Things",
        type: "things",
        stage: "interest",
        city: "Victoria, BC",
        lat: 48.414,
        lng: -123.357,
        supporters: 31,
        raised: 410,
        description:
          "A library of things for Cook Street Village: kitchen gear, camping equipment, party supplies, and more. Collecting names to demonstrate demand to the local community centre.",
      }),
      initiative({
        id: "sidney-repair-collective",
        name: "Sidney Repair Collective",
        type: "repair",
        stage: "forming",
        city: "Sidney, BC",
        lat: 48.65,
        lng: -123.399,
        supporters: 142,
        raised: 1875,
        advancementRequested: true,
        description:
          "A peninsula wide repair collective bringing menders together across Sidney and North Saanich. Past early interest and building a committee to secure a recurring space.",
      }),
      initiative({
        id: "esquimalt-tool-share",
        name: "Esquimalt Tool Share",
        type: "tool",
        stage: "interest",
        city: "Esquimalt, BC",
        lat: 48.431,
        lng: -123.414,
        supporters: 22,
        raised: 260,
        description:
          "A tool sharing initiative for Esquimalt residents, focused on home repair and gardening equipment. Just getting started and gathering its first supporters.",
      }),
      initiative({
        id: "cowichan-makerspace",
        name: "Cowichan Makerspace",
        type: "maker",
        stage: "forming",
        city: "Duncan, BC",
        lat: 48.7787,
        lng: -123.7079,
        supporters: 88,
        raised: 980,
        description:
          "A makerspace for the Cowichan Valley combining digital fabrication with traditional crafts. A founding group has formed and is recruiting champions and committee members.",
      }),
      initiative({
        id: "oak-bay-repair-cafe",
        name: "Oak Bay Repair Café",
        type: "repair",
        stage: "active",
        city: "Oak Bay, BC",
        lat: 48.4265,
        lng: -123.317,
        supporters: 0,
        raised: 6420,
        description:
          "A well established monthly repair café running out of a community hall: textiles, electronics, and bikes. Open and running, now formalizing toward stable funding.",
      }),
      initiative({
        id: "james-bay-library-of-things",
        name: "James Bay Library of Things",
        type: "things",
        stage: "interest",
        status: "pending",
        city: "Victoria, BC",
        lat: null,
        lng: null,
        supporters: 0,
        raised: 0,
        proposer: { name: "R. Okafor", email: "r.okafor@example.com" },
        createdAt: date("2026-06-29"),
        description:
          "Party supplies, camping gear, and kitchen equipment for the James Bay neighbourhood, hosted out of the community centre.",
      }),
      initiative({
        id: "gordon-head-tool-share",
        name: "Gordon Head Tool Share",
        type: "tool",
        stage: "interest",
        status: "pending",
        city: "Saanich, BC",
        lat: null,
        lng: null,
        supporters: 0,
        raised: 0,
        proposer: { name: "T. Mahlaba", email: "t.mahlaba@example.com" },
        createdAt: date("2026-06-30"),
        description:
          "Garden and home repair tools for the Gordon Head neighbourhood, shared from one shed.",
      }),
    ],
    supports: [
      {
        id: "s1",
        initiativeId: "fernwood-tool-library",
        userId: "jamie",
        name: "Jamie Chen",
        email: "jamie@example.com",
        postalCode: "V8T 1A1",
        createdAt: date("2026-06-27"),
      },
    ],
    contributions: [
      contribution({
        id: "c1",
        initiativeId: "fernwood-tool-library",
        userId: "jamie",
        name: "Jamie Chen",
        email: "jamie@example.com",
        amountCents: 2500,
        frequency: "once",
        createdAt: date("2026-06-28"),
      }),
      contribution({
        id: "c2",
        initiativeId: "westshore-makerspace",
        userId: null,
        name: "Community contribution",
        email: "",
        amountCents: 10000,
        frequency: "monthly",
        createdAt: date("2026-06-22"),
      }),
      contribution({
        id: "c3",
        initiativeId: "westshore-makerspace",
        userId: null,
        name: "Community contribution",
        email: "",
        amountCents: 4000,
        frequency: "once",
        createdAt: date("2026-06-15"),
      }),
    ],
    offers: [
      {
        id: "o1",
        initiativeId: "westshore-makerspace",
        userId: null,
        kind: "volunteer",
        name: "Sam R.",
        email: "sam@example.com",
        note: "Electronics bench mentor, Saturdays",
        status: "pending",
        createdAt: date("2026-06-24"),
      },
      {
        id: "o2",
        initiativeId: "westshore-makerspace",
        userId: null,
        kind: "donate",
        name: "Alicia T.",
        email: "alicia@example.com",
        note: "Donating a mitre saw and clamps",
        status: "pending",
        createdAt: date("2026-06-26"),
      },
      {
        id: "o3",
        initiativeId: "saanich-repair-cafe",
        userId: null,
        kind: "volunteer",
        name: "Noor H.",
        email: "noor@example.com",
        note: "Can host at the community hall kitchen monthly",
        status: "pending",
        createdAt: date("2026-06-26"),
      },
    ],
    updates: [
      {
        id: "u1",
        initiativeId: "westshore-makerspace",
        body: "The laser cutter is installed and our first safety orientation is booked. Thank you to everyone who chipped in.",
        createdAt: date("2026-06-20"),
      },
      {
        id: "u2",
        initiativeId: "fernwood-tool-library",
        body: "We're running storefront tours this weekend so supporters can see the space we hope to lease.",
        createdAt: date("2026-06-25"),
      },
    ],
    resources: [
      {
        id: "repair-cafe-starter-guide",
        title: "Repair café starter guide",
        type: "guide",
        topic: "Getting started",
        description:
          "Just start, stay consistent, and take care of your volunteers. Finding a first home, building a monthly rhythm, and recruiting fixers at the events themselves.",
        url: "",
        createdAt: date("2026-05-01"),
      },
      {
        id: "community-bonds-101",
        title: "Community bonds 101",
        type: "webinar",
        topic: "Funding",
        description:
          "Recorded session with Tapestry Community Capital on financing space and growth with your own community.",
        url: "",
        createdAt: date("2026-05-02"),
      },
      {
        id: "zoning-for-shared-workshops",
        title: "Zoning for shared workshops",
        type: "webinar",
        topic: "Space and zoning",
        description:
          "Navigating the sector's hardest barrier, with case studies of spaces that made it through the permitting maze.",
        url: "",
        createdAt: date("2026-05-03"),
      },
      {
        id: "volunteer-care-playbook",
        title: "Volunteer care playbook",
        type: "guide",
        topic: "Volunteers",
        description:
          "The small gestures that beat burnout: honoraria, lunch, and making the invitation to teach an active practice.",
        url: "",
        createdAt: date("2026-05-04"),
      },
      {
        id: "impact-measurement-toolkit",
        title: "Impact measurement toolkit",
        type: "toolkit",
        topic: "Measuring impact",
        description:
          "Track what your space delivers, from waste diverted to connection built, in terms cities and funders understand.",
        url: "",
        createdAt: date("2026-05-05"),
      },
      {
        id: "makerspace-starter-kit",
        title: "Makerspace starter kit",
        type: "toolkit",
        topic: "Getting started",
        description:
          "Tool lists, rule sets, train before you buy planning, insurance requirements, and the policy documents a new shared workshop needs.",
        url: "",
        createdAt: date("2026-05-06"),
      },
    ],
    notifications: [
      {
        id: "n1",
        userId: "jamie",
        text: "Fernwood Tool Library posted an update.",
        href: "/initiatives/fernwood-tool-library",
        createdAt: date("2026-06-25"),
      },
    ],
    audit: [],
    adminEmails: [],
    messages: [],
    attempts: [],
    requestLog: [],
    suppressions: new Set(),
    needs: {},
  };
}
