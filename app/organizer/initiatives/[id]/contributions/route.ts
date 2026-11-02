import { requireOwnedInitiative } from "@/lib/auth";
import { contributionsCsv } from "@/lib/csv";
import { contributionsFor } from "@/lib/data/participation";

export async function GET(
  _: Request,
  { params }: RouteContext<"/organizer/initiatives/[id]/contributions">,
) {
  const { initiative } = await requireOwnedInitiative((await params).id);
  return new Response(contributionsCsv(await contributionsFor(initiative.id)), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${initiative.id}-contributions.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
