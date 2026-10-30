import type { Metadata } from "next";
import { AdminPage } from "@/components/admin/AdminPage";
import { Hl } from "@/components/site/Decor";
import { EmptyState } from "@/components/ui/display";
import { requireAdmin } from "@/lib/auth";
import { contributionReport } from "@/lib/data/admin";
import { formatDollars } from "@/lib/format";

const EXPORT_URL = "/admin/contributions/export";

export const metadata: Metadata = {
  title: "Contributions",
  robots: { index: false },
};

export default async function AdminContributionsPage() {
  await requireAdmin();
  const report = await contributionReport();
  const totalCents = report.reduce((sum, row) => sum + row.totalCents, 0);

  return (
    <AdminPage
      title={
        <>
          Admin <Hl size="tall">contributions</Hl>
        </>
      }
    >
      <section className="card stack" aria-labelledby="total-heading">
        <h2 id="total-heading">Total {formatDollars(totalCents)}</h2>
        <a href={EXPORT_URL} className="btn btn-primary btn-sm">
          Export all as CSV
        </a>
        {report.length === 0 ? (
          <EmptyState title="No initiatives yet" />
        ) : (
          <ul className="rows">
            {report.map(({ initiative, contributions, totalCents }) => (
              <li key={initiative.id}>
                <div>
                  <strong>{initiative.name}</strong>
                  <p className="small muted">
                    {formatDollars(totalCents)} from {contributions.length}{" "}
                    {contributions.length === 1
                      ? "contribution"
                      : "contributions"}
                  </p>
                </div>
                <a
                  href={`${EXPORT_URL}?initiative=${encodeURIComponent(initiative.id)}`}
                  className="btn btn-ghost btn-sm"
                >
                  Export CSV
                  <span className="visually-hidden"> {initiative.name}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminPage>
  );
}
