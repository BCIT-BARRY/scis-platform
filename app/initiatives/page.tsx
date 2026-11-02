import Link from "next/link";
import { InitiativeMap } from "@/components/initiatives/InitiativeMap";
import { ProposeCta } from "@/components/initiatives/ProposeCta";
import { PageHero } from "@/components/initiatives/PageHero";
import { ProgramCard } from "@/components/initiatives/ProgramCard";
import pages from "@/components/initiatives/pages.module.css";
import { Hl } from "@/components/site/Decor";
import { Reveal } from "@/components/site/Reveal";
import { EmptyState } from "@/components/ui/display";
import { Pagination } from "@/components/ui/Pagination";
import {
  INITIATIVE_TYPE_LABEL,
  INITIATIVE_TYPES,
  type InitiativeType,
} from "@/lib/domain/catalog";
import { STAGE_LABEL, STAGES, type Stage } from "@/lib/domain/stages";
import { getThresholds } from "@/lib/data/admin";
import { listInitiatives } from "@/lib/data/initiatives";
import { paginate } from "@/lib/pagination";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Browse initiatives",
  description:
    "Find tool libraries, repair cafés, makerspaces, and libraries of things near you, and add your support.",
  path: "/initiatives",
});

const pick = <T extends string>(options: readonly T[], value: unknown) =>
  options.find((option) => option === value);

type Filters = { q?: string; type?: InitiativeType; stage?: Stage };

function hrefWith(filters: Filters, change: Partial<Filters>, page = 1) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...filters, ...change })) {
    if (value) params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/initiatives?${query}` : "/initiatives";
}

function FilterChips<T extends string>({
  label,
  name,
  options,
  labels,
  filters,
}: {
  label: string;
  name: "type" | "stage";
  options: readonly T[];
  labels: Record<T, string>;
  filters: Filters;
}) {
  const current = filters[name];
  return (
    <nav aria-label={label} className={pages.filterGroup}>
      <span className="label">{label}</span>
      <ul className="chips">
        {[undefined, ...options].map((option) => (
          <li key={option ?? "all"}>
            <Link
              className={pages.chip}
              href={hrefWith(filters, { [name]: option })}
              aria-current={current === option ? "true" : undefined}
              scroll={false}
            >
              {option ? labels[option] : "All"}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default async function BrowsePage({
  searchParams,
}: PageProps<"/initiatives">) {
  const params = await searchParams;
  const filters: Filters = {
    q: typeof params.q === "string" ? params.q.slice(0, 100) : undefined,
    type: pick(INITIATIVE_TYPES, params.type),
    stage: pick(STAGES, params.stage),
  };
  const thresholds = await getThresholds();
  const initiatives = await listInitiatives(filters);
  const everyInitiative = await listInitiatives();
  const filtered = Boolean(filters.q || filters.type || filters.stage);
  const current = paginate(initiatives, params.page);

  return (
    <>
      <PageHero
        bottom="150"
        eyebrow="Map and list"
        title={
          <>
            Initiatives <Hl size="hero">near you</Hl>
          </>
        }
        lede="Find shared infrastructure projects near you and add your support. Filter by type or stage of development."
        actions={
          <Link href="/start" className="btn btn-outline">
            Start an initiative
          </Link>
        }
      >
        <div className={pages.browseTop}>
          <Reveal delay={0.5} className={pages.controls}>
            <form role="search" action="/initiatives" className={pages.search}>
              <label htmlFor="initiative-search" className="visually-hidden">
                Search initiatives
              </label>
              <input
                id="initiative-search"
                type="search"
                name="q"
                className="input"
                placeholder="Search by name, place, or type"
                defaultValue={filters.q}
                key={filters.q}
              />
              {filters.type && (
                <input type="hidden" name="type" value={filters.type} />
              )}
              {filters.stage && (
                <input type="hidden" name="stage" value={filters.stage} />
              )}
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </form>
            <FilterChips
              label="Type"
              name="type"
              options={INITIATIVE_TYPES}
              labels={INITIATIVE_TYPE_LABEL}
              filters={filters}
            />
            <FilterChips
              label="Stage"
              name="stage"
              options={STAGES}
              labels={STAGE_LABEL}
              filters={filters}
            />
          </Reveal>

          <Reveal delay={0.6} className={pages.mapCard}>
            <InitiativeMap
              initiatives={initiatives}
              allInitiatives={everyInitiative}
            />
          </Reveal>
        </div>

        <Reveal delay={0.2} className={pages.resultsHead}>
          <h2 id="results-heading" aria-live="polite">
            {initiatives.length}{" "}
            {initiatives.length === 1 ? "initiative" : "initiatives"}
            {filtered && " match"}
          </h2>
          {filtered && (
            <Link href="/initiatives" scroll={false}>
              Clear filters
            </Link>
          )}
        </Reveal>

        {initiatives.length === 0 ? (
          <Reveal delay={0.3} className={pages.empty}>
            <EmptyState
              title={
                filtered
                  ? "No initiatives match those filters yet."
                  : "No initiatives are listed yet."
              }
              action={
                <Link href="/start" className="btn btn-accent btn-sm">
                  Propose one for your community
                </Link>
              }
            >
              {filtered
                ? "Try widening your search, or propose one for your community."
                : "Be the first to propose one for your community."}
            </EmptyState>
          </Reveal>
        ) : (
          <div className={pages.cards}>
            {current.items.map((initiative, index) => (
              <Reveal
                key={initiative.id}
                delay={0.3 + 0.1 * (index % 2)}
                className={pages.cardWrap}
              >
                <ProgramCard
                  initiative={initiative}
                  thresholds={thresholds}
                  layout={index % 2 === 0 ? "flip" : "desktop"}
                />
              </Reveal>
            ))}
          </div>
        )}
        <Pagination
          page={current.page}
          pages={current.pages}
          hrefFor={(page) => hrefWith(filters, {}, page)}
        />
      </PageHero>

      <ProposeCta />
    </>
  );
}
