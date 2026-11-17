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
      sub: `${thresholds.interest} residents`,
      body: `SCIS publishes the page and ${thresholds.interest} local residents add their name, email, and postal code to show interest.`,
      tint: "amber",
    },
    {
      n: "02",
      label: STAGE_LABEL.forming,
      sub: `${thresholds.forming} supporters`,
      body: `Grow to ${thresholds.forming} supporters, including 100 membership commitments and 5 local champions, and confirm a final candidate site.`,
      tint: "leaf",
    },
    {
      n: "03",
      label: STAGE_LABEL.active,
      sub: "Location & Funding",
      body: "With SCIS approval and a location partner, the committee finalizes a budget, plan, insurance, renovation scope, and launch date, then raises the funds to open.",
      tint: "blue",
    },
    {
      n: "04",
      label: STAGE_LABEL.funded,
      sub: "Open & Operating",
      body: "Doors are open. Volunteering, tool and material donations, money, and memberships stay open to everyone.",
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
