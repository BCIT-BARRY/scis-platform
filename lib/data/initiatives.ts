import { repo, type Initiative, type InitiativeFilters } from "./index";

export type { InitiativeFilters };
export { matchesQuery } from "./repo";

export const listInitiatives = (filters: InitiativeFilters = {}) =>
  repo.listInitiatives(filters);

export async function featuredInitiatives(limit: number) {
  return (await repo.listInitiatives()).slice(0, limit);
}

export async function getPublicInitiative(id: string) {
  const initiative = await repo.getInitiative(id);
  return initiative?.status === "published" ? initiative : undefined;
}

export const getInitiative = (id: string) => repo.getInitiative(id);

export async function relatedInitiatives(initiative: Initiative, limit = 3) {
  return (await repo.listInitiatives({ type: initiative.type }))
    .filter((i) => i.id !== initiative.id)
    .slice(0, limit);
}

export const initiativesOwnedBy = (userId: string) =>
  repo.initiativesOwnedBy(userId);

export const updatesFor = (initiativeId: string) =>
  repo.updatesFor(initiativeId);

export async function listedCount() {
  return (await repo.listInitiatives()).length;
}

export function slugBase(name: string) {
  const base = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return base || "initiative";
}

export async function slugify(name: string) {
  const base = slugBase(name);
  let slug = base;
  for (let n = 2; await repo.slugExists(slug); n++) slug = `${base}-${n}`;
  return slug;
}

export const editInitiative = (
  initiative: Initiative,
  input: Pick<Initiative, "name" | "city" | "description">,
) => repo.updateInitiative(initiative.id, input);
