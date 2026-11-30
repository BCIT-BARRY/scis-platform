import type { Metadata } from "next";
import Link from "next/link";
import { requestAdvancementAction } from "@/app/actions/organizer";
import { AppPage } from "@/components/account/AppPage";
import styles from "@/components/account/account.module.css";
import {
  EditInitiativeForm,
  UpdateForm,
  NeedsForm,
} from "@/components/organizer/OrganizerForms";
import { STATUS_LABEL } from "@/components/organizer/status";
import { Hl } from "@/components/site/Decor";
import { EmptyState, ProgressBar, StagePill } from "@/components/ui/display";
import { requireOwnedInitiative } from "@/lib/auth";
import { getThresholds } from "@/lib/data/admin";
import { PROPOSAL_UNDER_REVIEW } from "@/lib/domain/review";
import { updatesFor, needsFor } from "@/lib/data/initiatives";
import { contributionsFor } from "@/lib/data/participation";
import {
  advancement,
  progressPercent,
  STAGE_LABEL,
  supportLine,
  supporterGoal,
  stageContext,
} from "@/lib/domain/stages";
import { formatCents, formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Manage initiative",
  robots: { index: false },
};

export default async function ManageInitiativePage({
  params,
}: PageProps<"/organizer/initiatives/[id]/manage">) {
  const { initiative } = await requireOwnedInitiative((await params).id);
  const thresholds = await getThresholds();
  const published = initiative.status === "published";
  const [updates, contributions, needs] = await Promise.all([
    updatesFor(initiative.id),
    contributionsFor(initiative.id),
    needsFor(initiative.id),
  ]);
  const goal = supporterGoal(initiative.stage, thresholds);
  const progress = advancement(initiative, thresholds);
  const totalCents = contributions.reduce(
    (sum, c) => sum + c.amountCents - c.refundedCents,
    0,
  );

  return (
    <AppPage
      eyebrow="Manage Initiative"
      title={<Hl>{initiative.name}</Hl>}
      lede={initiative.city}
      actions={
        <>
          <Link href="/organizer" className="btn btn-ghost">
            All your initiatives
          </Link>
          {published && (
            <Link
              href={`/initiatives/${initiative.id}`}
              className="btn btn-ghost"
            >
              View public page
            </Link>
          )}
        </>
      }
    >
      <div className={`grid-2 ${styles.panels}`}>
        <section
          className={`card stack ${styles.panel}`}
          aria-labelledby="status-heading"
        >
          <h2 id="status-heading">Status</h2>
          {published ? (
            <>
              <p>
                <StagePill stage={initiative.stage} />
              </p>
              <p className="muted">
                {stageContext(initiative.stage, thresholds)}
              </p>
              <p className="num">{supportLine(initiative, thresholds)}</p>
              {goal !== null && (
                <ProgressBar
                  percent={progressPercent(initiative.supporters, goal)}
                  stage={initiative.stage}
                  label="Supporters toward the next stage"
                />
              )}
              {progress.kind === "pending" && (
                <p>Advancement requested. SCIS is reviewing it.</p>
              )}
              {progress.kind === "short" && (
                <p>
                  {progress.remaining} more{" "}
                  {progress.remaining === 1 ? "supporter" : "supporters"} to ask
                  for advancement.
                </p>
              )}
              {progress.kind === "eligible" && (
                <form
                  action={requestAdvancementAction.bind(null, initiative.id)}
                >
                  <button type="submit" className="btn btn-primary">
                    Request advancement to {STAGE_LABEL[progress.next]}
                  </button>
                </form>
              )}
            </>
          ) : (
            <>
              <p>
                <span className="pill pill-neutral">
                  {STATUS_LABEL[initiative.status]}
                </span>
              </p>
              {initiative.status === "pending" && (
                <p>{PROPOSAL_UNDER_REVIEW}</p>
              )}
            </>
          )}
        </section>

        <section
          className={`card stack ${styles.panel}`}
          aria-labelledby="edit-heading"
        >
          <h2 id="edit-heading">Details</h2>
          <EditInitiativeForm
            initiativeId={initiative.id}
            defaults={{
              name: initiative.name,
              city: initiative.city,
              description: initiative.description,
            }}
          />
        </section>

        {published && (
          <section
            className={`card stack ${styles.panel}`}
            aria-labelledby="updates-heading"
          >
            <h2 id="updates-heading">Updates</h2>
            <UpdateForm initiativeId={initiative.id} />
            {updates.length > 0 && (
              <ul className="rows">
                {updates.map((update) => (
                  <li key={update.id}>
                    <div>
                      <p>{update.body}</p>
                      <p className="small muted">
                        {formatDate(update.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section
          className={`card stack ${styles.panel}`}
          aria-labelledby="money-heading"
        >
          <h2 id="money-heading">Contributions</h2>
          {contributions.length === 0 ? (
            <EmptyState title="Nothing yet">
              Contributions to this initiative show up here.
            </EmptyState>
          ) : (
            <>
              <p className="num">
                {contributions.length}{" "}
                {contributions.length === 1 ? "contribution" : "contributions"}
                {" · "}
                {formatCents(totalCents)}
              </p>
              <p>
                <a
                  href={`/organizer/initiatives/${initiative.id}/contributions`}
                  className="btn btn-ghost btn-sm"
                >
                  Export contributions as CSV
                </a>
              </p>
            </>
          )}
        </section>

        {published && (
          <section
            className={`card stack ${styles.panel}`}
            aria-labelledby="needs-heading"
          >
            <h2 id="needs-heading">What It Needs</h2>
            <p className="small muted">
              Shown under “What it needs now” on your public page.
            </p>
            <NeedsForm initiativeId={initiative.id} defaults={needs} />
          </section>
        )}
      </div>
    </AppPage>
  );
}
