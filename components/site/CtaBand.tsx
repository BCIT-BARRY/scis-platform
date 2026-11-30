import Link from "next/link";
import type { ReactNode } from "react";
import { HERO_LEDE } from "@/lib/content";
import { Hl } from "./Decor";
import { Heading } from "./Heading";
import { Reveal } from "./Reveal";
import styles from "./CtaBand.module.css";

// Closing call to action shared by public pages.
export function CtaBand({
  eyebrow = "Join the Circular Movement",
  title = (
    <>
      Share More, Waste <Hl>Less</Hl>
    </>
  ),
  lede = HERO_LEDE,
  primary = { href: "/initiatives", label: "Browse Initiatives" },
  secondary = { href: "/start", label: "Propose an Initiative" },
  tone = "sand",
}: {
  eyebrow?: string;
  title?: ReactNode;
  lede?: ReactNode;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string } | null;
  tone?: "sand" | "amber" | "violet";
}) {
  return (
    <section
      data-motion="manual"
      className={`${styles.cta} ${tone === "sand" ? "" : styles.page} section-${tone}`}
      aria-labelledby="cta-heading"
    >
      <div className={styles.decor} aria-hidden="true">
        <div className={styles.decorLeft}>
          <span className={styles.arch} />
          <span className={styles.dash} />
          <span className={styles.star} />
        </div>
        <div className={styles.decorRight}>
          <span className={styles.peach} />
        </div>
      </div>
      <div className={`container ${styles.inner}`}>
        <div className={styles.top}>
          <Reveal delay={0.2}>
            <p className="eyebrow eyebrow-white">{eyebrow}</p>
          </Reveal>
          <Reveal delay={0.3}>
            <Heading id="cta-heading" align="center" className="display-cta">
              {title}
            </Heading>
          </Reveal>
        </div>
        <div className={styles.bottom}>
          <Reveal delay={0.4}>
            <p className="lede">{lede}</p>
          </Reveal>
          <Reveal delay={0.5} className={styles.buttons}>
            <Link href={primary.href} className="btn btn-primary">
              {primary.label}
            </Link>
            {secondary && (
              <Link href={secondary.href} className="btn btn-outline">
                {secondary.label}
              </Link>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
