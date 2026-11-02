import type { Metadata } from "next";
import { AdminPage } from "@/components/admin/AdminPage";
import { Hl } from "@/components/site/Decor";
import { EmptyState } from "@/components/ui/display";
import { requireAdmin } from "@/lib/auth";
import { auditLog, platformStats } from "@/lib/data/admin";
import { formatDate, formatDollars } from "@/lib/format";

export const metadata: Metadata = {
  title: "Admin overview",
  robots: { index: false },
};

export default async function AdminOverviewPage() {
  await requireAdmin();
  const [stats, log] = await Promise.all([platformStats(), auditLog()]);
  const tiles = [
    ["Proposals to review", String(stats.proposals), "tile-amber"],
    ["Advancement requests", String(stats.advancements), "tile-violet"],
    ["Live initiatives", String(stats.live), "tile-blue"],
    ["Raised", formatDollars(stats.raisedCents), "tile-leaf"],
  ];

  return (
    <AdminPage
      title={
        <>
          Admin <Hl size="tall">overview</Hl>
        </>
      }
    >
      <div className="grid-4">
        {tiles.map(([label, value, tile]) => (
          <div key={label} className={`stat ${tile}`}>
            <b className="num">{value}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <section className="card stack" aria-labelledby="audit-heading">
        <h2 id="audit-heading">Audit log</h2>
        {log.length === 0 ? (
          <EmptyState title="Nothing yet">
            Admin actions are recorded here.
          </EmptyState>
        ) : (
          <ul className="rows">
            {log.map((entry) => (
              <li key={entry.id}>
                <div>
                  <strong>{entry.action}</strong>
                  <p className="small muted">
                    {entry.target} · {entry.actorName} ·{" "}
                    {formatDate(entry.createdAt)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminPage>
  );
}
