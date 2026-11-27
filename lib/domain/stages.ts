export const STAGES = ["interest", "forming", "active", "funded"] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_LABEL: Record<Stage, string> = {
  interest: "Early Interest",
  forming: "Community Formation",
  active: "Secure Location and Fundraise",
  funded: "Active and Operating",
};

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
    ? "Securing a location and funds"
    : "Open and operating";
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
