export const PAGE_SIZE = 24;

export function paginate<T>(items: T[], requested: unknown, size = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const parsed = Number(typeof requested === "string" ? requested : 1);
  const page = Number.isInteger(parsed)
    ? Math.min(Math.max(parsed, 1), pages)
    : 1;
  return {
    items: items.slice((page - 1) * size, page * size),
    page,
    pages,
  };
}
