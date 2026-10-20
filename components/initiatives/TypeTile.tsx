import type { InitiativeType } from "@/lib/domain/catalog";
import styles from "./initiatives.module.css";

const ICON: Record<InitiativeType, string> = {
  tool: "M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z",
  repair:
    "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 13a7.5 7.5 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-1.7-1L15 3.5h-4l-.4 2.5a7.6 7.6 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.6a7.5 7.5 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 1.7 1l.4 2.5h4l.4-2.5a7.6 7.6 0 0 0 1.7-1l2.4 1 2-3.4z",
  maker: "M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6",
  things: "M4 7h16v13H4zM4 7l2-3h12l2 3M10 11h4",
};

export function TypeTile({
  type,
  size = 44,
  inset = false,
}: {
  type: InitiativeType;
  size?: number;
  inset?: boolean;
}) {
  const icon = (
    <svg width={size * 0.4} height={size * 0.4} viewBox="0 0 24 24">
      <path
        d={ICON[type]}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
  return (
    <span
      className={`${styles.tile} ${styles[`tile_${type}`]} ${inset ? styles.tileInset : ""}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {inset ? <span>{icon}</span> : icon}
    </span>
  );
}
