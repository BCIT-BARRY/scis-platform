import {
  STAGE_LABEL,
  STAGES,
  supporterGoal,
  type Stage,
  type Thresholds,
} from "@/lib/domain/stages";
import styles from "./pages.module.css";

const TINT: Record<Stage, string> = {
  interest: styles.amber,
  forming: styles.leaf,
  active: styles.blue,
  funded: styles.violet,
};

export const STAGE_HINT: Record<Stage, string> = {
  interest: "Residents add their name, email, and postal code.",
  forming: "Memberships, local champions, and a final candidate site.",
  active:
    "Approved with a partner, committee, budget, plan, insurance, renovation scope, and launch date.",
  funded: "Open for volunteering, donations, money, and memberships.",
};

export function stageDetail(stage: Stage, thresholds: Thresholds) {
  const goal = supporterGoal(stage, thresholds);
  if (stage === "interest") return `${goal} names`;
  if (stage === "forming") return `${goal} supporters`;
  if (stage === "active") return "Securing a location and funds";
  return "Open and operating";
}

export function StageTrack({
  current,
  thresholds,
}: {
  current: Stage;
  thresholds: Thresholds;
}) {
  const currentIndex = STAGES.indexOf(current);
  return (
    <ol className={styles.subjects}>
      {STAGES.map((stage, index) => {
        const state =
          index < currentIndex
            ? "done"
            : index === currentIndex
              ? "current"
              : "todo";
        return (
          <li
            key={stage}
            className={styles.subject}
            data-state={state}
            aria-current={state === "current" ? "step" : undefined}
          >
            <span className={`${styles.subjectTag} ${TINT[stage]}`}>
              {STAGE_LABEL[stage]}
            </span>
            <div className={styles.subjectBody}>
              <h3>{stageDetail(stage, thresholds)}</h3>
              <p className={styles.stageHint}>{STAGE_HINT[stage]}</p>
              {state !== "todo" && (
                <ul className={styles.itemList} aria-hidden="true">
                  <li>{state === "done" ? "Complete" : "Current stage"}</li>
                </ul>
              )}
            </div>
            {state === "done" && (
              <span className="visually-hidden">, complete</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
