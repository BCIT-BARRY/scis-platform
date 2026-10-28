import type { Contribution } from "@/lib/data/repo";

// Leading = + - @ would run as a formula in spreadsheet apps.
const neutralize = (value: string) =>
  /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;

const cell = (value: string) => {
  const safe = neutralize(value);
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

export const toCsv = (rows: string[][]) =>
  rows.map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";

export const contributionsCsv = (
  contributions: Pick<
    Contribution,
    "createdAt" | "name" | "email" | "amountCents" | "frequency"
  >[],
) =>
  toCsv([
    ["Date", "Name", "Email", "Amount (CAD)", "Frequency"],
    ...contributions.map((c) => [
      c.createdAt.toISOString().slice(0, 10),
      c.name,
      c.email,
      (c.amountCents / 100).toFixed(2),
      c.frequency,
    ]),
  ]);
