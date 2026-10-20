import type { CSSProperties, ReactNode } from "react";
import { CloudEdge } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import styles from "./pages.module.css";

export function PageHero({
  eyebrow,
  title,
  lede,
  actions,
  align = "center",
  size = "h1",
  bottom = "section",
  topWidth,
  cloud,
  background,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  lede?: ReactNode;
  actions?: ReactNode;
  align?: "center" | "start";
  size?: "h1" | "h2";
  bottom?: "section" | "flush" | "150";
  topWidth?: number;
  cloud?: "sand";
  background?: "sand";
  children?: ReactNode;
}) {
  const classes = [
    styles.hero,
    bottom === "flush" && styles.heroFlush,
    bottom === "150" && styles.hero150,
    background === "sand" && styles.sand,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <section
      data-motion="manual"
      className={classes}
      aria-labelledby="page-heading"
    >
      <div className="container">
        <div className={styles.content}>
          <div
            className={`${styles.top} ${align === "start" ? styles.topStart : ""}`}
            style={
              topWidth
                ? ({ "--top-w": `${topWidth}px` } as CSSProperties)
                : undefined
            }
          >
            <Reveal appear delay={0.2} className={styles.heading}>
              {eyebrow && <p className="eyebrow">{eyebrow}</p>}
              <Heading
                as="h1"
                id="page-heading"
                align={align === "center" ? "center" : "start"}
                className={`${styles.title} ${size === "h2" ? styles.title2 : styles.titleHero}`}
              >
                {title}
              </Heading>
            </Reveal>
            {lede && (
              <Reveal appear delay={0.35}>
                <p className={styles.lede}>{lede}</p>
              </Reveal>
            )}
            {actions && (
              <Reveal appear delay={0.35} className={styles.actions}>
                {actions}
              </Reveal>
            )}
          </div>
          {children}
        </div>
      </div>
      {cloud && (
        <div className={styles.cloud}>
          <CloudEdge tone={cloud} />
        </div>
      )}
    </section>
  );
}
