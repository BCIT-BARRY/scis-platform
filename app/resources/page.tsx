import Link from "next/link";
import { CtaProgram } from "@/components/initiatives/CtaProgram";
import { PageHero } from "@/components/initiatives/PageHero";
import pages from "@/components/initiatives/pages.module.css";
import { ResourceCard } from "@/components/resources/ResourceCard";
import { Hl } from "@/components/site/Decor";
import { Reveal } from "@/components/site/Reveal";
import { EmptyState } from "@/components/ui/display";
import { Pagination } from "@/components/ui/Pagination";
import {
  RESOURCE_TOPICS,
  RESOURCE_TYPE_LABEL,
  RESOURCE_TYPES,
} from "@/lib/domain/catalog";
import { listResources } from "@/lib/data/admin";
import { paginate } from "@/lib/pagination";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Resource library",
  description:
    "Practitioner guides, webinars, and toolkits for people running tool libraries, repair cafés, makerspaces, and libraries of things.",
  path: "/resources",
});

export default async function ResourcesPage({
  searchParams,
}: PageProps<"/resources">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.slice(0, 100) : "";
  const type = RESOURCE_TYPES.find((t) => t === params.type);
  const topic = RESOURCE_TOPICS.find((t) => t === params.topic);
  const resources = await listResources({ q, type, topic });
  const library = await listResources({});
  const current = paginate(resources, params.page);
  const hrefFor = (page: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries({ q, type, topic })) {
      if (value) query.set(key, value);
    }
    if (page > 1) query.set("page", String(page));
    return `/resources${query.size ? `?${query}` : ""}`;
  };

  return (
    <>
      <PageHero
        topWidth={760}
        eyebrow="Resource library"
        title={
          <>
            Answers others have <Hl size="hero">already found</Hl>
          </>
        }
        lede="Practitioner guides, webinars, and toolkits for the people running circular infrastructure initiatives."
      >
        <Reveal delay={0.35} className={pages.filterWrap}>
          <form role="search" action="/resources" className={pages.filter}>
            <div className="field">
              <label htmlFor="resource-q">What are you working on?</label>
              <input
                id="resource-q"
                type="search"
                name="q"
                className="input"
                placeholder="Volunteers, zoning, funding"
                defaultValue={q}
              />
            </div>
            <div className="field">
              <label htmlFor="resource-topic">Topic</label>
              <select
                id="resource-topic"
                name="topic"
                className="input"
                defaultValue={topic ?? ""}
              >
                <option value="">All topics</option>
                {RESOURCE_TOPICS.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="resource-type">Format</label>
              <select
                id="resource-type"
                name="type"
                className="input"
                defaultValue={type ?? ""}
              >
                <option value="">All formats</option>
                {RESOURCE_TYPES.map((option) => (
                  <option key={option} value={option}>
                    {RESOURCE_TYPE_LABEL[option]}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary">
              Find resources
            </button>
          </form>
        </Reveal>

        <Reveal delay={0.2} className={pages.resultsHead}>
          <h2>
            {resources.length}{" "}
            {resources.length === 1 ? "resource" : "resources"}
          </h2>
          {(q || type || topic) && <Link href="/resources">Clear filters</Link>}
        </Reveal>

        {resources.length === 0 ? (
          <Reveal delay={0.3} className={pages.empty}>
            {library.length === 0 ? (
              <EmptyState title="No resources yet.">
                Guides, webinars, and toolkits will appear here.
              </EmptyState>
            ) : (
              <EmptyState title="No resources match.">
                Try a different topic or a broader search.
              </EmptyState>
            )}
          </Reveal>
        ) : (
          <div className={pages.team}>
            {current.items.map((resource, index) => (
              <Reveal
                key={resource.id}
                delay={Math.min(0.2 + 0.1 * (index % 3), 0.9)}
                className={pages.cardWrap}
              >
                <ResourceCard resource={resource} />
              </Reveal>
            ))}
          </div>
        )}
        <Pagination
          page={current.page}
          pages={current.pages}
          hrefFor={hrefFor}
        />
      </PageHero>

      <CtaProgram
        eyebrow="For organizations"
        title={
          <>
            Does your organization{" "}
            <span>
              <Hl size="tall">do this work</Hl>?
            </span>
          </>
        }
        lede="List it on the platform to reach supporters, funding, volunteers, and resources. It takes about ten minutes."
        stats={[
          { value: String(library.length), label: "resources in the library" },
          { value: String(RESOURCE_TOPICS.length), label: "topics covered" },
        ]}
        action={{
          href: "/signup?role=organizer",
          label: "Create an organizer account",
        }}
        more={{ href: "/how-it-works", label: "How it works" }}
      />
    </>
  );
}
