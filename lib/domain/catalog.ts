export const INITIATIVE_TYPES = ["tool", "repair", "maker", "things"] as const;
export type InitiativeType = (typeof INITIATIVE_TYPES)[number];

export const INITIATIVE_TYPE_LABEL: Record<InitiativeType, string> = {
  tool: "Tool library",
  repair: "Repair café",
  maker: "Makerspace",
  things: "Library of things",
};

export const RESOURCE_TYPES = ["guide", "webinar", "toolkit"] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

export const RESOURCE_TYPE_LABEL: Record<ResourceType, string> = {
  guide: "Guide",
  webinar: "Webinar",
  toolkit: "Toolkit",
};

export const RESOURCE_TOPICS = [
  "Getting started",
  "Funding",
  "Volunteers",
  "Space and zoning",
  "Measuring impact",
] as const;
export type ResourceTopic = (typeof RESOURCE_TOPICS)[number];

export const OFFER_KINDS = ["volunteer", "donate", "champion"] as const;
export type OfferKind = (typeof OFFER_KINDS)[number];

export const OFFER_COPY: Record<
  OfferKind,
  { title: string; intro: string; noteLabel: string; fallbackNote: string }
> = {
  volunteer: {
    title: "Volunteer your skills",
    intro: "Tell the organizers how you'd like to help.",
    noteLabel: "How you'd like to help",
    fallbackNote: "Volunteer offer",
  },
  donate: {
    title: "Donate tools or materials",
    intro: "Let the organizers know what you'd like to donate.",
    noteLabel: "What you'd like to donate",
    fallbackNote: "Donation offer",
  },
  champion: {
    title: "Become a champion",
    intro:
      "Champions help lead an initiative toward opening. Tell us a little about you.",
    noteLabel: "A little about you",
    fallbackNote: "Champion application",
  },
};

export const ROLES = ["supporter", "organizer", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABEL: Record<Role, string> = {
  supporter: "Project Supporter",
  organizer: "Initiative Organizer",
  admin: "Site Admin",
};

export const CONTRIBUTION_PRESETS = [10, 25, 50, 100] as const;
