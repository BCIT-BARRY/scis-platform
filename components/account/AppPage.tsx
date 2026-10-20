import type { ReactNode } from "react";
import { PageHero } from "@/components/initiatives/PageHero";
import styles from "./account.module.css";

export function AppPage({
  eyebrow,
  title,
  lede,
  actions,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <PageHero
        size="h2"
        bottom="flush"
        eyebrow={eyebrow}
        title={title}
        lede={lede}
        actions={actions}
      />
      <div className={`container ${styles.body}`}>{children}</div>
    </>
  );
}
