import type { Metadata } from "next";
import { AdminPage } from "@/components/admin/AdminPage";
import { Hl } from "@/components/site/Decor";
import { EmptyState } from "@/components/ui/display";
import { requireAdmin } from "@/lib/auth";
import { allUsers } from "@/lib/data/admin";
import { ROLE_LABEL } from "@/lib/domain/catalog";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Users",
  robots: { index: false },
};

export default async function AdminUsersPage() {
  await requireAdmin();
  const users = await allUsers();

  return (
    <AdminPage
      title={
        <>
          Admin <Hl size="tall">users</Hl>
        </>
      }
    >
      <section className="card stack" aria-labelledby="users-heading">
        <h2 id="users-heading">
          {users.length} {users.length === 1 ? "user" : "users"}
        </h2>
        {users.length === 0 ? (
          <EmptyState title="No users yet" />
        ) : (
          <ul className="rows">
            {users.map((user) => (
              <li key={user.id}>
                <div>
                  <strong>{user.name}</strong>
                  <p className="small muted">
                    {user.email} · Joined {formatDate(user.createdAt)}
                  </p>
                </div>
                <span className="pill pill-neutral">
                  {ROLE_LABEL[user.role]}
                </span>
                {user.suspended && (
                  <span className="pill pill-danger">Suspended</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminPage>
  );
}
