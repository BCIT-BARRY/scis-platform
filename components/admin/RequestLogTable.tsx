import { EmptyState } from "@/components/ui/display";
import { maskEmail } from "@/lib/format";

export type RequestLogRow = {
  id: string;
  createdAt: Date;
  method: string;
  path: string;
  status: number;
  ip: string | null;
  userAgent: string | null;
  email: string | null;
};

const time = new Intl.DateTimeFormat("en-CA", {
  dateStyle: "short",
  timeStyle: "medium",
  timeZone: "America/Vancouver",
});

export function RequestLogTable({ rows }: { rows: RequestLogRow[] }) {
  if (rows.length === 0) return <EmptyState title="No requests found" />;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Time</th>
            <th scope="col">Method</th>
            <th scope="col">Path</th>
            <th scope="col">Status</th>
            <th scope="col">Address</th>
            <th scope="col">User</th>
            <th scope="col">Browser</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{time.format(row.createdAt)}</td>
              <td>{row.method}</td>
              <td>{row.path}</td>
              <td>{row.status}</td>
              <td>{row.ip ?? "Unknown"}</td>
              <td>{row.email ? maskEmail(row.email) : "Signed out"}</td>
              <td>{row.userAgent ?? "Unknown"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
