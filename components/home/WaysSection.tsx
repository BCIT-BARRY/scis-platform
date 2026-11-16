import Link from "next/link";
import { ArrowIcon, Hl } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { WAYS } from "@/lib/content";
import styles from "./home.module.css";

const TILE_CLASS = {
  blue: "tile-blue",
  leaf: "tile-leaf",
  violet: "tile-violet",
  amber: "tile-amber",
} as const;

export function WaysSection() {
  return (
    <section
      data-motion="manual"
      className={`${styles.sec} section`}
      aria-labelledby="ways-heading"
    >
      <div className={`container ${styles.sec}`}>
        <div className={styles.content}>
          <Reveal delay={0.2} className={styles.waysHeading}>
            <div className={styles.waysLeft}>
              <p className="eyebrow">Ways In</p>
              <Heading id="ways-heading">
                Ways to <Hl>Participate</Hl>
              </Heading>
            </div>
            <div className={styles.waysRight}>
              <p>
                Every name shows a venue or funder that the neighbourhood wants
                it. Every offer gets to the organizers directly.
              </p>
            </div>
          </Reveal>
          <div className={styles.waysGrid}>
            {WAYS.map((way, i) => (
              <Reveal key={way.title} delay={0.3 + 0.1 * i}>
                <Link href="/initiatives" className={styles.way}>
                  <div className={styles.wayLeft}>
                    <span className={`tile ${TILE_CLASS[way.tint]}`}>
                      <ArrowIcon size={24} />
                    </span>
                    <div className={styles.wayText}>
                      <h3>{way.title}</h3>
                      <p>{way.body}</p>
                    </div>
                  </div>
                  <div className={styles.wayRight}>
                    <span className={styles.wayArrow}>
                      <ArrowIcon size={18} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
