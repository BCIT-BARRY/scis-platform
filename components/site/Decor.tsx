import type { ReactNode } from "react";

// Highlight word used inside display headings: tilted green word, squiggle and star.
export function Hl({
  children,
  size,
}: {
  children: ReactNode;
  size?: "hero" | "tall";
}) {
  return (
    <span className={size ? `hl hl-${size}` : "hl"}>
      <span>{children}</span>
      <span className="squiggle" aria-hidden="true" />
      <span className="star" aria-hidden="true" />
    </span>
  );
}

export function ArrowIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M2 8h11M9 3.5L13.5 8 9 12.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const ICONS = {
  globe:
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 0c2.5 2.7 2.5 15.3 0 18m0-18c-2.5 2.7-2.5 15.3 0 18M3 12h18",
  phone:
    "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  mail: "M4 6h16v12H4zM4 7l8 6.5L20 7",
  check: "M5 12.5l4.5 4.5L19 7",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  eyeOff:
    "M3 3l18 18M10.6 5.1A9.5 9.5 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.5 6.6A16.5 16.5 0 0 0 2 12s3.5 7 10 7c1.7 0 3.2-.4 4.5-1M9.9 9.9a3 3 0 0 0 4.2 4.2",
  pin: "M12 21s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12zm0-9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
} as const;

export function Icon({
  name,
  size = 22,
}: {
  name: keyof typeof ICONS;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={ICONS[name]}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CloudEdge({
  tone,
  overlay = false,
}: {
  tone: "sand" | "paper" | "pine" | "leaf";
  overlay?: boolean;
}) {
  return (
    <div
      className={`cloud-edge cloud-${tone}${overlay ? " cloud-overlay" : ""}`}
      aria-hidden="true"
    />
  );
}
