import Link from "next/link";
import type { ReactNode } from "react";

const COMING_SOON_ROUTE = /^\/(organizer|admin)(?:[/?#]|$)/;

export function CtaLink({
  href,
  className,
  tag = true,
  children,
}: {
  href: string;
  className?: string;
  tag?: boolean;
  children: ReactNode;
}) {
  if (!COMING_SOON_ROUTE.test(href)) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <span aria-disabled="true" className={`${className ?? ""} cta-soon`}>
      {children}
      {tag && <span className="pill pill-soon">Coming soon</span>}
    </span>
  );
}
