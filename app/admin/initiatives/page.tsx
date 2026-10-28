import type { Metadata } from "next";
import { reviewInitiativeAction } from "@/app/actions/admin";
import styles from "@/components/admin/admin.module.css";
import { AdminPage } from "@/components/admin/AdminPage";
import { Hl } from "@/components/site/Decor";
import { EmptyState, StagePill } from "@/components/ui/display";
import { requireAdmin } from "@/lib/auth";
import { advancementRequests, pendingProposals } from "@/lib/data/admin";
import { formatDate } from "@/lib/format";
import { nextStage, STAGE_LABEL } from "@/lib/domain/stages";

export const metadata: Metadata = {
  title: "Initiative review",
  robots: { index: false },
};

export default async function AdminInitiativesPage() {
  await requireAdmin();
  const [proposals, requests] = await Promise.all([
    pendingProposals(),
    advancementRequests(),
  ]);

  return (
    <AdminPage
      title={
        <>
          Initiative <Hl size="tall">review</Hl>
        </>
      }
    >
      <section className="card stack" aria-labelledby="proposals-heading">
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

      <section className="card stack" aria-labelledby="advancement-heading">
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
    </AdminPage>
  );
}
