import Link from "next/link";
import type { ReactNode } from "react";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import styles from "./pages.module.css";

export function FormHero({
  trail,
  eyebrow,
  title,
  lede,
  notes,
  children,
}: {
  trail: { href?: string; label: string }[];
  eyebrow: string;
  title: ReactNode;
  lede: ReactNode;
  notes?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      data-motion="manual"
      className={`${styles.hero} ${styles.heroForm}`}
      aria-labelledby="page-heading"
    >
      <div className="container">
        <div className={styles.col}>
          <Reveal appear delay={0.2} className={styles.full}>
            <nav aria-label="Breadcrumb" className={styles.crumbs}>
              {trail.map((step, index) => (
                <span key={step.label} className={styles.crumb}>
                  {index > 0 && <span aria-hidden="true">→</span>}
                  {step.href ? (
                    <Link href={step.href}>{step.label}</Link>
                  ) : (
                    <span aria-current="page">{step.label}</span>
                  )}
                </span>
              ))}
            </nav>
          </Reveal>
          <div className={styles.formHero}>
            <div className={styles.formLeft}>
              <div className={styles.formTop}>
                <Reveal appear delay={0.2} className={styles.heading}>
                  <p className="eyebrow">{eyebrow}</p>
                  <Heading
                    as="h1"
                    id="page-heading"
                    className={`${styles.title} ${styles.titleHero}`}
                  >
                    {title}
                  </Heading>
                </Reveal>
                <Reveal appear delay={0.35}>
                  <p className={styles.ledeStart}>{lede}</p>
                </Reveal>
                {notes && (
                  <Reveal appear delay={0.4} className={styles.alerts}>
                    {notes}
                  </Reveal>
                )}
              </div>
            </div>
            <Reveal appear delay={0.3} className={styles.formRight}>
              <div className={styles.formCard}>{children}</div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
