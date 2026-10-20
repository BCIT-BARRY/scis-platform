"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useState, type ReactNode } from "react";
import styles from "./SiteHeader.module.css";

// Below 1200px the nav becomes a panel with no motion of its own; only the overlay and the bars animate.
export function MobileMenu({
  children,
  login,
  cta,
}: {
  children: ReactNode;
  login: ReactNode;
  cta: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const id = useId();

  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className={styles.right} data-open={open}>
        <div className={styles.loginBar}>{login}</div>
        <div className={styles.ctaBar}>{cta}</div>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="visually-hidden">Menu</span>
          <span
            className={`${styles.bar} ${styles.barTop}`}
            aria-hidden="true"
          />
          <span
            className={`${styles.bar} ${styles.barBottom}`}
            aria-hidden="true"
          />
        </button>
      </div>
      <div id={id} className={styles.menu} data-open={open}>
        {children}
        <div className={styles.panelAccount}>
          {login}
          <div className={styles.ctaPanel}>{cta}</div>
        </div>
      </div>
      <div
        className={styles.overlay}
        data-open={open}
        aria-hidden="true"
        onClick={() => setOpen(false)}
      />
    </>
  );
}
