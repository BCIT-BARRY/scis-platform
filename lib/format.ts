const cad = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  maximumFractionDigits: 0,
});
const cadExact = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
});
const day = new Intl.DateTimeFormat("en-CA", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "America/Vancouver",
});

export const formatDollars = (cents: number) => cad.format(cents / 100);
export const formatCents = (cents: number) => cadExact.format(cents / 100);
export const formatDate = (date: Date) => day.format(date);

export const maskEmail = (email: string) =>
  email.replace(/^(.)[^@]*(@.+)$/, "$1***$2");

export const firstName = (name: string) => name.split(" ")[0];

export const receiptReference = (id: string) => id.slice(0, 8).toUpperCase();
