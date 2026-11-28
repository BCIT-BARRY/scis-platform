"use client";

import { useState } from "react";
import {
  STAGE_LABEL,
  STAGES,
  type Stage,
  type Thresholds,
} from "@/lib/domain/stages";
import { STAGE_HINT, stageDetail } from "./StageTrack";
import styles from "./pages.module.css";

// A compact stage track. The line underneath describes the current stage by
// default and follows hover, keyboard focus or a tap on any other stage.
export function StageSwitcher({
  current,
  thresholds,
}: {
  current: Stage;
  thresholds: Thresholds;
}) {
  const [shown, setShown] = useState<Stage>(current);
  const currentIndex = STAGES.indexOf(current);

  return (
    <div className={styles.stageCard}>
      <h2 id="stage-heading" className={styles.stageEyebrow}>
        Initiative stage
      </h2>
      <ol className={styles.track}>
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
              data-state={state}
              aria-current={state === "current" ? "step" : undefined}
            >
              <button
                type="button"
                className={styles.trackButton}
                aria-describedby="stage-note"
                onMouseEnter={() => setShown(stage)}
                onMouseLeave={() => setShown(current)}
                onFocus={() => setShown(stage)}
                onBlur={() => setShown(current)}
                onClick={() => setShown(stage)}
              >
                <span className={styles.trackDot} aria-hidden="true" />
                <span className={styles.trackLabel}>{STAGE_LABEL[stage]}</span>
                <span className={styles.trackDetail}>
                  {stageDetail(stage, thresholds)}
                </span>
                {state === "done" && (
                  <span className="visually-hidden">, complete</span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <p id="stage-note" className={styles.stageNote} aria-live="polite">
        <b>{STAGE_LABEL[shown]}:</b> {STAGE_HINT[shown]}
      </p>
    </div>
  );
}
