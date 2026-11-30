import { cache } from "react";
import { geocodeCity } from "@/lib/maps";
import { notifyAdmins } from "./admin";
import { repo, type Initiative, type InitiativeFilters, } from "./index";


export type { InitiativeFilters };
export { matchesQuery } from "./repo";

export const listInitiatives = (filters: InitiativeFilters = {}) =>
  repo.listInitiatives(filters);

export const getPublicInitiative = cache(async (id: string) => {
  const initiative = await repo.getInitiative(id);
  return initiative?.status === "published" ? initiative : undefined;
});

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

export const needsFor = (initiativeId: string) => repo.needsFor(initiativeId);

export async function saveNeeds(initiative: Initiative, needs: string[]) {
  await repo.setNeeds(initiative.id, needs);
}

export const recentUpdates = (limit: number) => repo.recentUpdates(limit);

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

export async function editInitiative(
  initiative: Initiative,
  input: Pick<Initiative, "name" | "city" | "description">,
) {
  const cityChanged = input.city !== initiative.city;
  const needsReview =
    initiative.status === "published" &&
    (cityChanged ||
      input.name !== initiative.name ||
      input.description !== initiative.description);
  const notifyStaff = needsReview && !initiative.flagged;
  const location = cityChanged ? await geocodeCity(input.city) : undefined;
  await repo.updateInitiative(initiative.id, {
    ...input,
    ...(cityChanged && {
      lat: location?.lat ?? null,
      lng: location?.lng ?? null,
    }),
    ...(needsReview && { flagged: true }),
  });
  if (notifyStaff) {
    await notifyAdmins(`Edited after publishing: ${input.name}.`, "/admin");
  }
  return needsReview;
}

