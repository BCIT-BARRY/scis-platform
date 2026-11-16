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

function detail(stage: Stage, thresholds: Thresholds) {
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
              <h3>{detail(stage, thresholds)}</h3>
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
