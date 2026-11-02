import type { InitiativeStatus } from "@/lib/data/repo";

export const STATUS_LABEL: Record<InitiativeStatus, string> = {
  pending: "Under review",
  published: "Published",
  rejected: "Not published",
  archived: "Archived",
};
