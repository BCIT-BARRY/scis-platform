import Link from "next/link";
import { StagePill } from "@/components/ui/display";
import type { Initiative } from "@/lib/data/repo";
import {
  advancement,
  nextStepText,
  supportLine,
  type Thresholds,
} from "@/lib/domain/stages";
import { STATUS_LABEL } from "./status";

// One row per initiative: a link to its manage page, where it stands and what comes next.
export function OrganizerInitiatives({
  initiatives,
  thresholds,
}: {
  initiatives: Initiative[];
  thresholds: Thresholds;
}) {
  return (
    <ul className="rows">
      {initiatives.map((initiative) => (
        <li key={initiative.id}>
          <div>
            <Link href={`/organizer/initiatives/${initiative.id}/manage`}>
              <strong>{initiative.name}</strong>
            </Link>
            <p className="small muted">{initiative.city}</p>
            <NextStep initiative={initiative} thresholds={thresholds} />
          </div>
          {initiative.status === "published" ? (
            <StagePill stage={initiative.stage} />
          ) : (
            <span className="pill pill-neutral">
              {STATUS_LABEL[initiative.status]}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

function NextStep({
  initiative,
  thresholds,
}: {
  initiative: Initiative;
  thresholds: Thresholds;
}) {
  if (initiative.status !== "published") return null;
  const progress = advancement(initiative, thresholds);
  const step = nextStepText(progress);
  return (
    <p className="small num">
      {supportLine(initiative, thresholds)}
      {step && (
        <>
          {" · "}
          {progress.kind === "eligible" ? <strong>{step}</strong> : step}
        </>
      )}
    </p>
  );
}
