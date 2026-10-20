import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ProgressBar, StagePill } from "@/components/ui/display";
import { INITIATIVE_TYPE_LABEL } from "@/lib/domain/catalog";
import {
  progressPercent,
  supporterGoal,
  type Thresholds,
} from "@/lib/domain/stages";
import type { Initiative } from "@/lib/data";
import { supportLine } from "./InitiativeCard";
import { TypeTile } from "./TypeTile";
import { TYPE_VISUALS } from "./typeVisuals";
import styles from "./pages.module.css";

export function ProgramCard({
  initiative,
  thresholds,
  layout = "desktop",
  headingLevel = 3,
}: {
  initiative: Initiative;
  thresholds: Thresholds;
  layout?: "flip" | "desktop" | "stack";
  headingLevel?: 2 | 3;
}) {
  const Heading = `h${headingLevel}` as const;
  const visual = TYPE_VISUALS[initiative.type];
  const goal = supporterGoal(initiative.stage, thresholds);
  return (
    <Link
      href={`/initiatives/${initiative.id}`}
      className={`${styles.card} ${layout === "flip" ? styles.flip : ""} ${layout === "stack" ? styles.stack : ""}`}
      style={{ "--card-bg": visual.bg } as CSSProperties}
    >
      <div className={styles.cardLeft}>
        <div className={styles.cardIcons}>
          <TypeTile type={initiative.type} size={50} inset />
          <StagePill stage={initiative.stage} />
        </div>
        <div className={styles.cardBody}>
          <Heading className={styles.cardTitle}>{initiative.name}</Heading>
          <p className={styles.cardMeta}>
            {initiative.city} · {INITIATIVE_TYPE_LABEL[initiative.type]}
          </p>
          <p className={styles.cardText}>{initiative.description}</p>
          <div className={styles.cardFoot}>
            <ProgressBar
              stage={initiative.stage}
              percent={
                goal === null
                  ? null
                  : progressPercent(initiative.supporters, goal)
              }
              label={`${initiative.name} progress`}
            />
            <p className="num">{supportLine(initiative, thresholds)}</p>
          </div>
        </div>
      </div>
      <div className={styles.cardImage}>
        <span>
          <Image
            src={visual.photo}
            alt=""
            placeholder="blur"
            fill
            sizes="(max-width: 809px) 350px, 303px"
          />
        </span>
      </div>
    </Link>
  );
}
