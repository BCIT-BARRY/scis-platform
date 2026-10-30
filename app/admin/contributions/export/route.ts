import { requireAdmin } from "@/lib/auth";
import { toCsv } from "@/lib/csv";
import { contributionReport } from "@/lib/data/admin";

export async function GET(request: Request) {
  await requireAdmin();
  const only = new URL(request.url).searchParams.get("initiative");
  const report = (await contributionReport()).filter(
    ({ initiative }) => !only || initiative.id === only,
  );
  const rows = report.flatMap(({ initiative, contributions }) =>
    contributions.map((c) => [
      c.createdAt.toISOString().slice(0, 10),
      initiative.name,
      c.name,
      c.email,
      (c.amountCents / 100).toFixed(2),
      c.frequency,
    ]),
  );
  return new Response(
    toCsv([
      ["Date", "Initiative", "Name", "Email", "Amount (CAD)", "Frequency"],
      ...rows,
    ]),
    {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${only ? (report[0]?.initiative.id ?? "initiative") : "all"}-contributions.csv"`,
        "Cache-Control": "private, no-store",
      },
    },
  );
}
