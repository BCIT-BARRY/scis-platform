import type { Metadata } from "next";
import { AdminPage } from "@/components/admin/AdminPage";
import { ResourceCard } from "@/components/resources/ResourceCard";
import { Hl } from "@/components/site/Decor";
import { EmptyState } from "@/components/ui/display";
import { requireAdmin } from "@/lib/auth";
import { listResources } from "@/lib/data/admin";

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
      {resources.length === 0 ? (
        <EmptyState title="No resources yet" />
      ) : (
        <div className="grid-3">
          {resources.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      )}
    </AdminPage>
  );
}
