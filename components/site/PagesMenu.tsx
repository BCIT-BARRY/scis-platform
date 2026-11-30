"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import styles from "./SiteHeader.module.css";

export function PagesMenu({
  label,
  links,
}: {
  label: string;
  links: { href: string; label: string }[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const pathname = usePathname();
  const current = links.some(
    (link) => pathname === link.href || pathname.startsWith(`${link.href}/`),
  );

  // Close after navigating to a new page.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Close on Escape or a click outside the dropdown.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <div className={styles.dropdown} ref={ref}>
      <button
        type="button"
        className={`${styles.link} ${styles.dropdownButton}`}
        aria-expanded={open}
        aria-current={current ? "page" : undefined}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
      >
        {label}
        <span className={styles.caret} aria-hidden="true" />
      </button>
      <ul id={id} className={styles.dropdownPanel} hidden={!open}>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={styles.dropdownLink}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
