import type { Metadata } from "next";
import { removeResourceAction } from "@/app/actions/admin";
import { AdminPage } from "@/components/admin/AdminPage";
import { ResourceForm } from "@/components/admin/ResourceForm";
import { Hl } from "@/components/site/Decor";
import { EmptyState } from "@/components/ui/display";
import { requireAdmin } from "@/lib/auth";
import { listResources } from "@/lib/data/admin";
import { RESOURCE_TYPE_LABEL } from "@/lib/domain/catalog";

export const metadata: Metadata = {
  title: "Resources",
  robots: { index: false },
};

export default async function AdminResourcesPage() {
  await requireAdmin();
  const resources = await listResources();

  return (
    <AdminPage
      title={
        <>
          Admin <Hl size="tall">resources</Hl>
        </>
      }
    >
      <section className="card stack" aria-labelledby="add-heading">
        <h2 id="add-heading">Add a resource</h2>
        <ResourceForm />
      </section>

      <section className="card stack" aria-labelledby="library-heading">
        <h2 id="library-heading">
          {resources.length} {resources.length === 1 ? "resource" : "resources"}
        </h2>
        {resources.length === 0 ? (
          <EmptyState title="No resources yet" />
        ) : (
          <ul className="rows">
            {resources.map((resource) => (
              <li key={resource.id}>
                <div>
                  <strong>{resource.title}</strong>
                  <p className="small muted">
                    {RESOURCE_TYPE_LABEL[resource.type]} · {resource.topic}
                  </p>
                  <details>
                    <summary>
                      Edit
                      <span className="visually-hidden"> {resource.title}</span>
                    </summary>
                    <ResourceForm resource={resource} />
                  </details>
                </div>
                <form action={removeResourceAction}>
                  <input type="hidden" name="id" value={resource.id} />
                  <button className="btn btn-ghost btn-sm">
                    Remove
                    <span className="visually-hidden"> {resource.title}</span>
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminPage>
  );
}
