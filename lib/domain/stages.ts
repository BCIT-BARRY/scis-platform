export const STAGES = ["interest", "forming", "active", "funded"] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_LABEL: Record<Stage, string> = {
  interest: "Early Interest",
  forming: "Community Formation",
  active: "Secure Location and Fundraise",
  funded: "Active and Operating",
};

export const stageContext = (stage: Stage, t: Thresholds) =>
  ({
    interest: `SCIS publishes the page and ${t.interest} local residents add their name, email, and postal code to show interest..`,
    forming: `Grow to ${t.forming} supporters, including 100 membership commitments and 5 local champions, and confirm a final candidate site.`,
    active:
      "With SCIS approval and a location partner, the committee finalizes a budget, plan, insurance, renovation scope, and launch date, then raises the funds to open.",
    funded:
      "Doors are open. Volunteering, tool and material donations, money, and memberships stay open to everyone.",
  })[stage];

export type Thresholds = { interest: number; forming: number };

export const DEFAULT_THRESHOLDS: Thresholds = { interest: 50, forming: 300 };

export function supporterGoal(stage: Stage, thresholds: Thresholds) {
  if (stage === "interest") return thresholds.interest;
  if (stage === "forming") return thresholds.forming;
  return null;
}

export function supportLine(
  initiative: { stage: Stage; supporters: number },
  thresholds: Thresholds,
) {
  const goal = supporterGoal(initiative.stage, thresholds);
  if (goal !== null) return `${initiative.supporters} of ${goal} supporters`;
  return initiative.stage === "active"
    ? "Securing a location and funds."
    : "Open and operating.";
}

export function nextStage(stage: Stage): Stage | null {
  if (stage === "interest") return "forming";
  if (stage === "forming") return "active";
  return null;
}

export function progressPercent(have: number, goal: number) {
  return Math.min(100, Math.round((have / goal) * 100));
}

export type Advancement =
  | { kind: "pending" }
  | { kind: "eligible"; next: Stage }
  | { kind: "short"; goal: number; remaining: number }
  | { kind: "none" };

export function advancement(
  initiative: {
    stage: Stage;
    supporters: number;
    advancementRequested: boolean;
  },
  thresholds: Thresholds,
): Advancement {
  if (initiative.advancementRequested) return { kind: "pending" };
  const goal = supporterGoal(initiative.stage, thresholds);
  const next = nextStage(initiative.stage);
  if (goal === null || next === null) return { kind: "none" };
  if (initiative.supporters >= goal) return { kind: "eligible", next };
  return { kind: "short", goal, remaining: goal - initiative.supporters };
}

export function nextStepText(progress: Advancement) {
  if (progress.kind === "short") return `${progress.remaining} to go`;
  if (progress.kind === "eligible")
    return `Ready: request advancement to ${STAGE_LABEL[progress.next]}`;
  if (progress.kind === "pending") return "Advancement requested";
  return null;
}
