// Test accounts for user testing. Independent of the sample data in lib/data/seed.ts.
// Local development only: the seed script refuses anything but a local database.

export const TEST_PASSWORD = "password123";

export type TestRole = "supporter" | "organizer" | "admin";

export type TestUser = {
  key: string;
  archetype: string;
  name: string;
  email: string;
  role: TestRole;
  postalCode: string;
};

export const TEST_USERS: TestUser[] = [
  {
    key: "noor",
    archetype: "The Neighbour",
    name: "Noor Haddad",
    email: "noor@example.com",
    role: "supporter",
    postalCode: "V8S 4A1",
  },
  {
    key: "elias",
    archetype: "The Starter",
    name: "Elias Moreau",
    email: "elias@example.com",
    role: "organizer",
    postalCode: "V9A 5K2",
  },
  {
    key: "tomas",
    archetype: "The Operator",
    name: "Tomás Ferreira",
    email: "tomas@example.com",
    role: "organizer",
    postalCode: "V8Z 1H3",
  },
  {
    key: "harper",
    archetype: "The Steward",
    name: "Harper Quinn",
    email: "harper@example.com",
    role: "admin",
    postalCode: "",
  },
  {
    key: "zoe",
    archetype: "The Commuter",
    name: "Zoe Armitage",
    email: "zoe@example.com",
    role: "supporter",
    postalCode: "V9B 2T6",
  },
  {
    key: "amara",
    archetype: "The Newcomer",
    name: "Amara Osei",
    email: "amara@example.com",
    role: "supporter",
    postalCode: "V8N 3C7",
  },
];

export type TestInitiative = {
  id: string;
  name: string;
  type: "tool" | "repair" | "maker" | "things";
  stage: "interest" | "forming" | "active" | "funded";
  status: "pending" | "published";
  city: string;
  lat: number;
  lng: number;
  description: string;
  owner: string;
  supporters: number;
  raisedCents: number;
};

export const TEST_INITIATIVES: TestInitiative[] = [
  {
    // The Starter: two names short of the default Early Interest threshold of 50.
    id: "view-royal-gear-library",
    name: "View Royal Gear Library",
    type: "things",
    stage: "interest",
    status: "published",
    city: "View Royal, BC",
    lat: 48.4552,
    lng: -123.4318,
    description:
      "A neighbourhood library of camping and outdoor gear for View Royal families: tents, stoves, packs and paddles to borrow instead of buy. Gathering names to show demand to the town hall.",
    owner: "elias",
    supporters: 48,
    raisedCents: 0,
  },
  {
    // The Operator: open and running, with contributions already coming in.
    id: "gorge-makerspace",
    name: "Gorge Makerspace",
    type: "maker",
    stage: "funded",
    status: "published",
    city: "Victoria, BC",
    lat: 48.4399,
    lng: -123.3894,
    description:
      "A shared workshop with woodworking, metalworking and electronics benches, open to members six days a week. Run by volunteers and funded by memberships and donations.",
    owner: "tomas",
    supporters: 412,
    raisedCents: 116500,
  },
  {
    // The Steward: waiting in the proposal queue.
    id: "fairfield-sewing-library",
    name: "Fairfield Sewing Library",
    type: "things",
    stage: "interest",
    status: "pending",
    city: "Victoria, BC",
    lat: 48.4106,
    lng: -123.3418,
    description:
      "A lending library of sewing machines, sergers and patterns for Fairfield residents, with a monthly mending night in the community hall.",
    owner: "tomas",
    supporters: 0,
    raisedCents: 0,
  },
  {
    // The Steward: a second proposal, so approve and reject can both be tried.
    id: "hillside-bike-repair-stand",
    name: "Hillside Bike Repair Stand",
    type: "repair",
    stage: "interest",
    status: "pending",
    city: "Victoria, BC",
    lat: 48.44,
    lng: -123.356,
    description:
      "A free public bike repair stand with tools and a pump, staffed by volunteers on weekend mornings near the Hillside bus loop.",
    owner: "elias",
    supporters: 0,
    raisedCents: 0,
  },
];

export type TestContribution = {
  initiativeId: string;
  name: string;
  email: string;
  amountCents: number;
  frequency: "once" | "monthly";
  daysAgo: number;
};

// Donors are not accounts. They give the Operator numbers to review.
export const TEST_CONTRIBUTIONS: TestContribution[] = [
  {
    initiativeId: "gorge-makerspace",
    name: "Linnea Park",
    email: "linnea@example.com",
    amountCents: 5000,
    frequency: "monthly",
    daysAgo: 40,
  },
  {
    initiativeId: "gorge-makerspace",
    name: "Owen Strand",
    email: "owen.strand@example.com",
    amountCents: 10000,
    frequency: "once",
    daysAgo: 21,
  },
  {
    initiativeId: "gorge-makerspace",
    name: "Bridget Sloan",
    email: "bridget@example.com",
    amountCents: 1500,
    frequency: "monthly",
    daysAgo: 12,
  },
  {
    initiativeId: "gorge-makerspace",
    name: "Westshore Credit Union",
    email: "giving@example.com",
    amountCents: 100000,
    frequency: "once",
    daysAgo: 5,
  },
];

export type TestUpdate = {
  initiativeId: string;
  body: string;
  daysAgo: number;
};

export const TEST_UPDATES: TestUpdate[] = [
  {
    initiativeId: "gorge-makerspace",
    body: "The woodshop is open Tuesday to Sunday. New members can book a safety orientation from the front desk.",
    daysAgo: 9,
  },
];

export type TestNotification = {
  user: string;
  text: string;
  href: string;
  daysAgo: number;
};

export const TEST_NOTIFICATIONS: TestNotification[] = [
  {
    user: "elias",
    text: "View Royal Gear Library is two names away from asking for Community Formation.",
    href: "/organizer/initiatives/view-royal-gear-library/manage",
    daysAgo: 1,
  },
  {
    user: "tomas",
    text: "Gorge Makerspace received a $1,000 contribution.",
    href: "/organizer/initiatives/gorge-makerspace/manage",
    daysAgo: 5,
  },
];
