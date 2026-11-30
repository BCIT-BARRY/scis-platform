import type { ReactNode } from "react";
import styles from "./confirm.module.css";

export function ConfirmCard({
  title,
  lede,
  note,
  children,
}: {
  title: ReactNode;
  lede: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.wrap}>
      <div className="container">
        <div className={styles.card}>
          <span className={styles.badge} aria-hidden="true">
            <svg viewBox="0 0 24 24" width="34" height="34" fill="none">
              <rect
                x="3.5"
                y="5.5"
                width="17"
                height="13"
                rx="2.5"
                stroke="currentColor"
                strokeWidth="2.2"
              />
              <path
                d="M4.5 7.5l7.5 6 7.5-6"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.lede}>{lede}</p>
          <div className={styles.action}>{children}</div>
          {note && <p className={styles.note}>{note}</p>}
          <p className={styles.brand}>
            Sharing &amp; Circular Innovations Society
          </p>
        </div>
      </div>
    </section>
  );
}
