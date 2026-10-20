import type { ReactNode } from "react";
import { CloudEdge } from "@/components/site/Decor";
import { Heading } from "@/components/site/Heading";
import { Reveal } from "@/components/site/Reveal";
import { STAGE_LABEL, type Stage } from "@/lib/domain/stages";

export function StagePill({ stage }: { stage: Stage }) {
  return <span className={`pill pill-${stage}`}>{STAGE_LABEL[stage]}</span>;
}

const STAGE_BAR: Record<Stage, string> = {
  interest: "var(--amber)",
  forming: "var(--leaf-mid)",
  active: "var(--blue)",
  funded: "var(--violet)",
};

export function ProgressBar({
  percent,
  stage,
  label,
}: {
  percent: number | null;
  stage: Stage;
  label: string;
}) {
  if (percent === null) return null;
  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-label={label}
    >
      <span style={{ width: `${percent}%`, background: STAGE_BAR[stage] }} />
    </div>
  );
}

export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {children && <p className="muted">{children}</p>}
      {action}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  lede,
  actions,
  media,
  decor,
  cloud = "paper",
  align = "center",
  size = "lg",
  soon = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  lede?: ReactNode;
  actions?: ReactNode;
  media?: ReactNode;
  decor?: ReactNode;
  cloud?: "paper" | "sand";
  align?: "center" | "left";
  size?: "lg" | "md";
  soon?: boolean;
}) {
  const left = align === "left";
  return (
    <header
      data-motion="manual"
      className={`page-hero ${left ? "left" : ""} ${size === "md" ? "md" : ""} ${media ? "has-media" : ""}`}
    >
      <div className="container">
        <div className="page-hero-top">
          <Reveal appear delay={0.2} className="page-hero-title">
            {soon && <p className="pill pill-soon">Coming soon</p>}
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <Heading
              as="h1"
              align={left ? "start" : "center"}
              className="heading-page"
            >
              {title}
            </Heading>
          </Reveal>
          {lede && (
            <Reveal appear delay={0.35} className="page-hero-lede">
              <p className="lede">{lede}</p>
            </Reveal>
          )}
          {actions && (
            <Reveal appear delay={0.5} className="page-hero-actions">
              {actions}
            </Reveal>
          )}
        </div>
        {media && (
          <Reveal appear delay={0.4} className="page-hero-media">
            {media}
          </Reveal>
        )}
      </div>
      {decor}
      {media && <CloudEdge tone={cloud} overlay />}
    </header>
  );
}
