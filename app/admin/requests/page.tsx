import type { Metadata } from "next";
import { AdminPage } from "@/components/admin/AdminPage";
import { RequestLogTable } from "@/components/admin/RequestLogTable";
import { Hl } from "@/components/site/Decor";
import { requireAdmin } from "@/lib/auth";
import { requestLog } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Requests",
  robots: { index: false },
};

const STATUS_CLASSES = [2, 3, 4, 5];

export default async function AdminRequestsPage({
  searchParams,
}: PageProps<"/admin/requests">) {
  await requireAdmin();
  const params = await searchParams;
  const pathPrefix =
    typeof params.path === "string" ? params.path.slice(0, 100) : "";
  const statusClass = STATUS_CLASSES.find((c) => String(c) === params.status);
  const rows = await requestLog({ pathPrefix, statusClass });

  return (
    <AdminPage
      title={
        <>
          Request <Hl size="tall">log</Hl>
        </>
      }
      lede="The newest 200 page requests from the last 30 days."
    >
      <form role="search" action="/admin/requests" className="card stack">
        <div className="field">
          <label htmlFor="request-path">Path starts with</label>
          <input
            id="request-path"
            type="search"
            name="path"
            className="input"
            placeholder="/admin"
            defaultValue={pathPrefix}
          />
        </div>
        <div className="field">
          <label htmlFor="request-status">Status</label>
          <select
            id="request-status"
            name="status"
            className="input"
            defaultValue={statusClass ?? ""}
          >
            <option value="">All statuses</option>
            {STATUS_CLASSES.map((c) => (
              <option key={c} value={c}>
                {c}xx
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary">
          Filter
        </button>
      </form>

      <section className="card stack" aria-labelledby="requests-heading">
        <h2 id="requests-heading">
          {rows.length} {rows.length === 1 ? "request" : "requests"}
        </h2>
        <RequestLogTable rows={rows} />
      </section>
    </AdminPage>
  );
}
