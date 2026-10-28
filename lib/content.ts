import type { InitiativeType } from "@/lib/domain/catalog";
import { formatPhone } from "@/lib/phone";

export const HERO_EYEBROW = "Tool libraries · repair cafés · makerspaces";
export const HERO_EYEBROW_MORE = " · libraries of things";

export const HERO_LEDE =
  "Support a local initiative, start one of your own, or join the national network of organizations making it happen.";

export const MISSION =
  "The Sharing and Circular Innovations Society helps communities develop, fund, and launch tool libraries, repair cafés, makerspaces, and libraries of things, so neighbours can share rather than consume.";

export const TRUST_LINE =
  "A project of the Sharing & Circular Innovations Society";

export const TICKER = [
  "Tool libraries",
  "Repair cafés",
  "Makerspaces",
  "Libraries of things",
  "Thingeries",
  "Group insurance",
  "Group purchasing",
  "Shared back office",
  "Advocacy",
];

export const NUMBERS = [
  { value: "6.1%", label: "of Canada's economy is circular today" },
  {
    value: "62%",
    label: "of global emissions come from making the things we use",
  },
  { value: "2,500+", label: "repair cafés now run worldwide" },
  { value: "20%", label: "typical savings when organizations buy together" },
];

export const PLATFORM_GIVES = [
  {
    title: "Public presence",
    body: "Your own initiative page, discoverable by the whole community.",
  },
  {
    title: "Direct funding",
    body: "One time and recurring contributions, processed on the platform.",
  },
  {
    title: "Volunteers & donations",
    body: "Offers of skills, tools, and materials, managed in your portal.",
  },
  {
    title: "Resource library",
    body: "Practitioner guides, webinars, and downloads.",
  },
];

export const TRACKS = [
  {
    tag: "Support",
    title: "Back a local initiative",
    body: "Browse projects near you, add your name, and help good ideas reach the community support they need.",
    href: "/initiatives",
    cta: "Browse the map",
    gives: [
      "Add your name",
      "Contribute once or monthly",
      "Volunteer or donate tools",
      "Track it all on your dashboard",
    ],
  },
  {
    tag: "Start",
    title: "Propose a new project",
    body: "Have an idea for a tool library or repair café? Submit it, gather support, and we'll help you get it off the ground.",
    href: "/start",
    cta: "Start an initiative",
    gives: [
      "SCIS staff review",
      "Clear stages and thresholds",
      "Share one page with your neighbourhood",
      "Updates reach every supporter",
    ],
  },
  {
    tag: "List",
    title: "List your organization",
    body: "Already running a circular infrastructure space? Get a public presence, direct funding, volunteers, and resources.",
    href: "/signup?role=organizer",
    cta: "See what you get",
    gives: PLATFORM_GIVES.map((item) => item.title),
  },
];

export const WAYS = [
  {
    title: "Add my name",
    body: "Show a venue or funder that the neighbourhood wants it.",
    tint: "blue",
  },
  {
    title: "Contribute funds",
    body: "One time or recurring, processed on the platform.",
    tint: "leaf",
  },
  {
    title: "Volunteer skills",
    body: "Tell the organizers how you would like to help.",
    tint: "violet",
  },
  {
    title: "Donate tools or materials",
    body: "Let the organizers know what you can give.",
    tint: "amber",
  },
] as const;

export const POOLED_SERVICES = [
  "Group insurance",
  "Group purchasing",
  "Shared back office",
  "Advocacy",
];

export const TEAM = [
  { name: "Britany Lawrence", photo: "/images/team-britany-lawrence.png" },
  { name: "Conner Wear", photo: "/images/team-conner-wear.png" },
  { name: "Kieran Wallace", photo: "/images/team-kieran-wallace.png" },
];

export const VALUES = [
  {
    title: "Equity & Accessibility",
    body: "Access first for underserved and financially vulnerable communities.",
  },
  {
    title: "Community Empowerment",
    body: "Grassroots action and collaborative local solutions.",
  },
  {
    title: "Sustainable Systems",
    body: "Systems that reduce waste and promote long term environmental responsibility.",
  },
  {
    title: "Partnership & Innovation",
    body: "Organizations, governments, and funders bringing shared infrastructure to life.",
  },
];

export const FAQS = [
  {
    q: "Do I need an account to support an initiative?",
    a: "No. You can add your name or contribute with just your name and email. An account lets you track everything you've backed in one place.",
  },
  {
    q: "Why do you ask for my postal code?",
    a: "It confirms supporters are local, which is what venues, partners, and funders want to see. It is never shown publicly.",
  },
  {
    q: "Who decides when an initiative moves to the next stage?",
    a: "The organizers ask once they reach the threshold, and SCIS staff verify the requirements before approving.",
  },
  {
    q: "Can an existing organization join?",
    a: "Yes. Create an organizer account to get a public page, direct contributions, volunteer offers, and the resource library.",
  },
];

export const TYPE_COPY: Record<
  InitiativeType,
  { body: string; tint: "blue" | "leaf" | "violet" | "amber"; glyph: string }
> = {
  tool: {
    body: "Borrow the tools for a job instead of buying them once and storing them forever.",
    tint: "leaf",
    glyph: "TL",
  },
  repair: {
    body: "Neighbours fix things together so usable goods stay out of the landfill.",
    tint: "amber",
    glyph: "RC",
  },
  maker: {
    body: "Shared workshops and equipment for building, prototyping, and learning.",
    tint: "violet",
    glyph: "MS",
  },
  things: {
    body: "Equipment lending libraries, the Thingery model, for everything from tents to sewing machines.",
    tint: "blue",
    glyph: "LT",
  },
};

const POSTAL_ADDRESS = {
  street: "1308 Merritt Street",
  city: "Victoria",
  region: "BC",
  postalCode: "V8X 2P6",
};

const ADDRESS = `${POSTAL_ADDRESS.street}, ${POSTAL_ADDRESS.city}, ${POSTAL_ADDRESS.region} ${POSTAL_ADDRESS.postalCode}`;
const PHONE_E164 = "+17788287033";

export const CONTACT = {
  postalAddress: POSTAL_ADDRESS,
  address: ADDRESS,
  mapsHref: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`,
  phone: formatPhone(PHONE_E164),
  phoneHref: `tel:${PHONE_E164}`,
};

export const PAGES = [
  { href: "/", label: "Home" },
  { href: "/initiatives", label: "Initiatives" },
  { href: "/start", label: "Start an initiative" },
  { href: "/incubator", label: "Incubator" },
  { href: "/membership", label: "Membership" },
  { href: "/resources", label: "Resources" },
  { href: "/events", label: "Events" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export const POLICIES = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/cookies", label: "Cookies" },
  { href: "/accessibility", label: "Accessibility" },
  { href: "/donation-policy", label: "Donations" },
  { href: "/refunds", label: "Refunds" },
];
