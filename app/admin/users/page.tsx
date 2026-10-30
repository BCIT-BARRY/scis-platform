import type { Metadata } from "next";
import { setSuspendedAction } from "@/app/actions/admin";
import { AdminPage } from "@/components/admin/AdminPage";
import { InviteStaffForm } from "@/components/admin/InviteStaffForm";
import { Hl } from "@/components/site/Decor";
import { EmptyState } from "@/components/ui/display";
import { requireAdmin } from "@/lib/auth";
import { allUsers, pendingInvites } from "@/lib/data/admin";
import { ROLE_LABEL } from "@/lib/domain/catalog";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Users",
  robots: { index: false },
};

export default async function AdminUsersPage() {
  const admin = await requireAdmin();
  const [users, invited] = await Promise.all([allUsers(), pendingInvites()]);

  return (
    <AdminPage
      title={
        <>
          Admin <Hl size="tall">users</Hl>
        </>
      }
    >
      <section className="card stack" aria-labelledby="invite-heading">
        <h2 id="invite-heading">Invite staff</h2>
        <InviteStaffForm />
      </section>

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
                  {invited.includes(user.email)
                    ? "Invited"
                    : ROLE_LABEL[user.role]}
                </span>
                {user.suspended && (
                  <span className="pill pill-danger">Suspended</span>
                )}
                {user.id !== admin.id && (
                  <form action={setSuspendedAction}>
                    <input type="hidden" name="id" value={user.id} />
                    <input
                      type="hidden"
                      name="suspended"
                      value={String(!user.suspended)}
                    />
                    <button className="btn btn-ghost btn-sm">
                      {user.suspended ? "Restore" : "Suspend"}
                      <span className="visually-hidden"> {user.name}</span>
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminPage>
  );
}
