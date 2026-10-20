import type { ReactNode } from "react";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import styles from "./account.module.css";

export function AuthLayout({
  eyebrow,
  title,
  lede,
  note,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: string;
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section data-motion="manual" className={styles.auth}>
      <div className="container">
        <div className={styles.grid}>
          <Reveal appear delay={0.2} className={styles.left}>
            <div className={styles.title}>
              <p className="eyebrow">{eyebrow}</p>
              <Heading as="h1" className="heading-page heading-tilted">
                {title}
              </Heading>
            </div>
            {lede && <p className={styles.lede}>{lede}</p>}
          </Reveal>
          <Reveal appear delay={0.3} className={`form-card ${styles.right}`}>
            {children}
            {note && <p>{note}</p>}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
