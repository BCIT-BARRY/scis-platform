import type { Metadata } from "next";
import {
  reviewInitiativeAction,
  setInitiativeFlagAction,
} from "@/app/actions/admin";
import styles from "@/components/admin/admin.module.css";
import { AdminPage } from "@/components/admin/AdminPage";
import { Hl } from "@/components/site/Decor";
import { EmptyState, StagePill } from "@/components/ui/display";
import { requireAdmin } from "@/lib/auth";
import {
  advancementRequests,
  allInitiatives,
  pendingProposals,
} from "@/lib/data/admin";
import { formatDate } from "@/lib/format";
import { nextStage, STAGE_LABEL } from "@/lib/domain/stages";

export const metadata: Metadata = {
  title: "Initiative review",
  robots: { index: false },
};

export default async function AdminInitiativesPage() {
  await requireAdmin();
  const [proposals, requests, all] = await Promise.all([
    pendingProposals(),
    advancementRequests(),
    allInitiatives(),
  ]);
  const listed = all.filter(
    (i) => i.status === "published" || i.status === "archived",
  );

  return (
    <AdminPage
      title={
        <>
          Initiative <Hl size="tall">review</Hl>
        </>
      }
    >
      <section
        id="proposals"
        className="card stack"
        aria-labelledby="proposals-heading"
      >
        <h2 id="proposals-heading">Proposals to review</h2>
        {proposals.length === 0 ? (
          <EmptyState title="No proposals waiting" />
        ) : (
          <ul className="rows">
            {proposals.map((initiative) => (
              <li key={initiative.id}>
                <div>
                  <strong>{initiative.name}</strong>
                  <p className="small muted">
                    {initiative.city} · {initiative.proposer.name} ·{" "}
                    {formatDate(initiative.createdAt)}
                  </p>
                  <p className="small">{initiative.description}</p>
                </div>
                <form
                  action={reviewInitiativeAction}
                  className={styles.actions}
                >
                  <input type="hidden" name="id" value={initiative.id} />
                  <button
                    name="decision"
                    value="approve"
                    className="btn btn-primary btn-sm"
                  >
                    Approve
                    <span className="visually-hidden"> {initiative.name}</span>
                  </button>
                  <button
                    name="decision"
                    value="reject"
                    className="btn btn-ghost btn-sm"
                  >
                    Reject
                    <span className="visually-hidden"> {initiative.name}</span>
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        id="advancement"
        className="card stack"
        aria-labelledby="advancement-heading"
      >
        <h2 id="advancement-heading">Advancement requests</h2>
        {requests.length === 0 ? (
          <EmptyState title="No advancement requests" />
        ) : (
          <ul className="rows">
            {requests.map((initiative) => {
              const next = nextStage(initiative.stage);
              return (
                <li key={initiative.id}>
                  <div>
                    <strong>{initiative.name}</strong>
                    <p className="small muted">{initiative.city}</p>
                  </div>
                  <StagePill stage={initiative.stage} />
                  <form
                    action={reviewInitiativeAction}
                    className={styles.actions}
                  >
                    <input type="hidden" name="id" value={initiative.id} />
                    {next && (
                      <button
                        name="decision"
                        value="advance"
                        className="btn btn-primary btn-sm"
                      >
                        Advance to {STAGE_LABEL[next]}
                        <span className="visually-hidden">
                          {" "}
                          {initiative.name}
                        </span>
                      </button>
                    )}
                    <button
                      name="decision"
                      value="decline"
                      className="btn btn-ghost btn-sm"
                    >
                      Decline
                      <span className="visually-hidden">
                        {" "}
                        {initiative.name}
                      </span>
                    </button>
                  </form>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section
        id="manage"
        className="card stack"
        aria-labelledby="manage-heading"
      >
        <h2 id="manage-heading">Manage initiatives</h2>
        {listed.length === 0 ? (
          <EmptyState title="No initiatives yet" />
        ) : (
          <ul className="rows">
            {listed.map((initiative) => {
              const archived = initiative.status === "archived";
              const controls = [
                ["featured", initiative.featured, "Feature", "Unfeature"],
                ["archived", archived, "Archive", "Restore"],
                ["flagged", initiative.flagged, "Flag", "Clear flag"],
              ] as const;
              return (
                <li key={initiative.id}>
                  <div>
                    <strong>{initiative.name}</strong>
                    <p className="small muted">
                      {initiative.city}
                      {initiative.featured && " · Featured"}
                      {archived && " · Archived"}
                      {initiative.flagged && " · Flagged"}
                    </p>
                  </div>
                  <div className={styles.actions}>
                    {controls.map(([flag, on, setLabel, clearLabel]) => (
                      <form key={flag} action={setInitiativeFlagAction}>
                        <input type="hidden" name="id" value={initiative.id} />
                        <input type="hidden" name="flag" value={flag} />
                        <input type="hidden" name="on" value={String(!on)} />
                        <button className="btn btn-ghost btn-sm">
                          {on ? clearLabel : setLabel}
                          <span className="visually-hidden">
                            {" "}
                            {initiative.name}
                          </span>
                        </button>
                      </form>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </AdminPage>
  );
}
