import Link from "next/link";
import type { ReactNode } from "react";
import { CtaLink } from "@/components/site/CtaLink";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import styles from "./pages.module.css";

export function CtaProgram({
  eyebrow,
  title,
  lede,
  stats,
  action,
  more,
}: {
  eyebrow: string;
  title: ReactNode;
  lede: ReactNode;
  stats: { value: string; label: string }[];
  action: { href: string; label: string };
  more?: { href: string; label: string };
}) {
  return (
    <section
      data-motion="manual"
      className={`${styles.cta} section-amber`}
      aria-labelledby="cta-heading"
    >
      <div className={styles.ctaDecor} aria-hidden="true">
        <div className={styles.ctaDecorHalf}>
          <span className={styles.ctaArch} />
          <span className={styles.ctaDash} />
          <span className={styles.ctaStar} />
        </div>
        <div className={styles.ctaDecorHalf}>
          <span className={styles.ctaPeach} />
        </div>
      </div>
      <div className="container">
        <div className={styles.ctaInner}>
          <div className={styles.ctaTop}>
            <Reveal delay={0.2} className={styles.heading}>
              <p className="eyebrow eyebrow-white">{eyebrow}</p>
              <Heading
                id="cta-heading"
                align="center"
                className={`${styles.title} display-cta`}
              >
                {title}
              </Heading>
            </Reveal>
            <Reveal delay={0.4}>
              <div className={styles.ctaDesc}>
                <p className={styles.lede}>{lede}</p>
                {more && (
                  <Link href={more.href} className="link-arrow">
                    {more.label}
                  </Link>
                )}
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.5} className={styles.ctaBar}>
            <div className={styles.ctaStats}>
              {stats.map((stat) => (
                <div key={stat.label} className={styles.ctaStat}>
                  <b>{stat.value}</b>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
            <span className={styles.ctaLine} aria-hidden="true" />
            <div className={styles.ctaAction}>
              <CtaLink href={action.href} className="btn btn-primary">
                {action.label}
              </CtaLink>
            </div>
          </Reveal>
        </div>
      </div>
      <span className={styles.ctaStrip} aria-hidden="true" />
    </section>
  );
}
