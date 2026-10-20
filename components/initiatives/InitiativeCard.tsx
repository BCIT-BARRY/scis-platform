import Link from "next/link";
import { ProgressBar, StagePill } from "@/components/ui/display";
import { INITIATIVE_TYPE_LABEL } from "@/lib/domain/catalog";
import {
  progressPercent,
  supporterGoal,
  type Thresholds,
} from "@/lib/domain/stages";
import type { Initiative } from "@/lib/data";
import { TypeTile } from "./TypeTile";
import styles from "./initiatives.module.css";

export function supportLine(initiative: Initiative, thresholds: Thresholds) {
  const goal = supporterGoal(initiative.stage, thresholds);
  return goal === null
    ? "Open and running"
    : `${initiative.supporters} of ${goal} supporters`;
}

export function InitiativeCard({
  initiative,
  thresholds,
  headingLevel = 3,
  tint,
}: {
  initiative: Initiative;
  thresholds: Thresholds;
  headingLevel?: 2 | 3;
  tint?: "blue" | "leaf" | "violet" | "amber";
}) {
  const Heading = `h${headingLevel}` as const;
  const goal = supporterGoal(initiative.stage, thresholds);
  return (
    <article className={`${styles.card} ${tint ? styles[`card_${tint}`] : ""}`}>
      <div className={styles.cardTop}>
        <TypeTile type={initiative.type} />
        <StagePill stage={initiative.stage} />
      </div>
      <Heading className={styles.cardTitle}>
        <Link href={`/initiatives/${initiative.id}`}>{initiative.name}</Link>
      </Heading>
      <p className="muted small">
        {initiative.city} · {INITIATIVE_TYPE_LABEL[initiative.type]}
      </p>
      <p className={styles.cardDesc}>{initiative.description}</p>
      <div className={styles.cardFoot}>
        <ProgressBar
          stage={initiative.stage}
          percent={
            goal === null ? null : progressPercent(initiative.supporters, goal)
          }
          label={`${initiative.name} progress`}
        />
        <p className="small num">{supportLine(initiative, thresholds)}</p>
      </div>
    </article>
  );
}
