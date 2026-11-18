import Link from "next/link";
import { Hl } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { InitiativeCard } from "@/components/initiatives/InitiativeCard";
import type { Initiative } from "@/lib/data";
import type { Thresholds } from "@/lib/domain/stages";
import styles from "./home.module.css";

const TINT = ["blue", "violet", "amber"] as const;
const ROTATION = [styles.rotL, "", styles.rotR] as const;

export function FeaturedSection({
  featured,
  thresholds,
  count,
}: {
  featured: Initiative[];
  thresholds: Thresholds;
  count: number;
}) {
  return (
    <section
      data-motion="manual"
      className={`${styles.sec} section`}
      aria-labelledby="near-heading"
    >
      <div className={`container ${styles.sec}`}>
        <div className={styles.content}>
          <Reveal delay={0.2} className={styles.centerHeading}>
            <Heading id="near-heading" align="center">
              Initiatives Gathering <Hl size="tall">Support</Hl>
            </Heading>
          </Reveal>
          <div className={styles.featuredGrid}>
            {featured.map((initiative, i) => (
              <Reveal
                key={initiative.id}
                delay={0.3 + 0.1 * i}
                className={`${styles.featuredItem} ${ROTATION[i] ?? ""}`}
              >
                <span className={styles.featuredStar} aria-hidden="true" />
                <InitiativeCard
                  initiative={initiative}
                  thresholds={thresholds}
                  tint={TINT[i % TINT.length]}
                />
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.6}>
            <Link href="/initiatives" className={styles.ratingPill}>
              {count} {count === 1 ? "initiative" : "initiatives"} listed, view
              all on the map
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
