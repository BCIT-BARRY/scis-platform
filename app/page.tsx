import { FeaturedSection } from "@/components/home/FeaturedSection";
import { HeroSection } from "@/components/home/HeroSection";
import { NetworkSection } from "@/components/home/NetworkSection";
import { NumbersSection } from "@/components/home/NumbersSection";
import { StagesSection } from "@/components/home/StagesSection";
import { TeamSection } from "@/components/home/TeamSection";
import { TracksSection } from "@/components/home/TracksSection";
import { TypesSection } from "@/components/home/TypesSection";
import { WaysSection } from "@/components/home/WaysSection";
import { CtaBand } from "@/components/site/CtaBand";
import { FaqSection } from "@/components/site/FaqSection";
import { getThresholds } from "@/lib/data/admin";
import { listInitiatives } from "@/lib/data/initiatives";
import { INITIATIVE_TYPES } from "@/lib/domain/catalog";
import { STAGE_LABEL } from "@/lib/domain/stages";
import { jsonLdScript, organizationJsonLd, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({ path: "/" });

export default async function Home() {
  const thresholds = await getThresholds();
  const all = await listInitiatives();
  const countByType = Object.fromEntries(
    INITIATIVE_TYPES.map((type) => [
      type,
      all.filter((initiative) => initiative.type === type).length,
    ]),
  );

  const stages = [
    {
      n: "01",
      label: STAGE_LABEL.interest,
      sub: `${thresholds.interest} names`,
      body: "SCIS reviews the proposal and publishes the page. Neighbours add their names.",
      tint: "amber",
    },
    {
      n: "02",
      label: STAGE_LABEL.forming,
      sub: `${thresholds.forming} supporters`,
      body: "Prove capacity: champions, a location, an income source, and a plan.",
      tint: "leaf",
    },
    {
      n: "03",
      label: STAGE_LABEL.active,
      sub: "Location & Funding",
      body: "Lock in a space and raise the funds to open. Updates, contributions, and offers keep flowing through the page.",
      tint: "blue",
    },
    {
      n: "04",
      label: STAGE_LABEL.funded,
      sub: "Open & Operating",
      body: "Doors open. Recurring income and pooled services keep the space running for the long haul.",
      tint: "violet",
    },
  ] as const;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(organizationJsonLd()),
        }}
      />
      <HeroSection />
      <TypesSection countByType={countByType} />
      <NumbersSection />
      <StagesSection stages={stages} />
      <TeamSection />
      <WaysSection />
      <NetworkSection />
      {all.length > 0 && (
        <FeaturedSection
          featured={all.slice(0, 3)}
          thresholds={thresholds}
          count={all.length}
        />
      )}
      <TracksSection />
      <FaqSection />
      <CtaBand />
    </>
  );
}
