// Leading = + - @ would run as a formula in spreadsheet apps.
const neutralize = (value: string) =>
  /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;

const cell = (value: string) => {
  const safe = neutralize(value);
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

export const toCsv = (rows: string[][]) =>
  rows.map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
