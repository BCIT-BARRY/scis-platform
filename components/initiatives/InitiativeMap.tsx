import Link from "next/link";
import type { Stage } from "@/lib/domain/stages";
import type { Initiative } from "@/lib/data";
import { mapsKey } from "@/lib/services";
import { GoogleMap } from "./GoogleMap";
import styles from "./initiatives.module.css";

const WIDTH = 400;
const HEIGHT = 440;
const PAD = 36;

const PIN_COLOUR: Record<Stage, string> = {
  interest: "var(--amber)",
  forming: "var(--leaf-mid)",
  active: "var(--blue)",
  funded: "var(--violet)",
};

type Located = Initiative & { lat: number; lng: number };

export function project(points: { lat: number; lng: number }[]) {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const [minLat, maxLat] = [Math.min(...lats), Math.max(...lats)];
  const [minLng, maxLng] = [Math.min(...lngs), Math.max(...lngs)];
  const kx = Math.cos(((minLat + maxLat) / 2) * (Math.PI / 180));
  const spanX = Math.max((maxLng - minLng) * kx, 0.01);
  const spanY = Math.max(maxLat - minLat, 0.01);
  const scale = Math.min((WIDTH - PAD * 2) / spanX, (HEIGHT - PAD * 2) / spanY);
  const offsetX = (WIDTH - spanX * scale) / 2;
  const offsetY = (HEIGHT - spanY * scale) / 2;
  return (p: { lat: number; lng: number }) => ({
    x: offsetX + (p.lng - minLng) * kx * scale,
    y: offsetY + (maxLat - p.lat) * scale,
  });
}

export function InitiativeMap({
  initiatives,
  allInitiatives,
}: {
  initiatives: Initiative[];
  allInitiatives: Initiative[];
}) {
  const located = (list: Initiative[]) =>
    list.filter((i): i is Located => i.lat !== null && i.lng !== null);
  const everyPin = located(allInitiatives);
  const shown = new Set(initiatives.map((i) => i.id));

  if (mapsKey) {
    return (
      <GoogleMap
        apiKey={mapsKey}
        pins={located(initiatives).map((i) => ({
          id: i.id,
          name: i.name,
          city: i.city,
          stage: i.stage,
          lat: i.lat,
          lng: i.lng,
        }))}
      />
    );
  }
  if (everyPin.length === 0) return null;
  const toPoint = project(everyPin);

  return (
    <figure className={styles.map}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="group"
        aria-label="Map of initiatives. The list beside the map has the same initiatives."
      >
        <defs>
          <pattern
            id="grid"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r="1" fill="var(--map-land)" />
          </pattern>
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill="var(--map-water)" />
        <rect width={WIDTH} height={HEIGHT} fill="url(#grid)" />
        {everyPin.map((initiative) => {
          const { x, y } = toPoint(initiative);
          const visible = shown.has(initiative.id);
          return (
            <Link
              key={initiative.id}
              href={`/initiatives/${initiative.id}`}
              className={styles.pin}
              aria-label={`${initiative.name}, ${initiative.city}`}
              aria-hidden={visible ? undefined : true}
              tabIndex={visible ? undefined : -1}
              data-dim={!visible}
            >
              <circle
                cx={x}
                cy={y}
                r={11}
                fill={visible ? PIN_COLOUR[initiative.stage] : "var(--line)"}
                stroke="var(--card)"
                strokeWidth={3}
              />
              <text x={x + 15} y={y + 4} className={styles.pinLabel}>
                {initiative.name}
              </text>
            </Link>
          );
        })}
      </svg>
      <figcaption className="small muted">
        Schematic map, not to scale. {initiatives.length}{" "}
        {initiatives.length === 1 ? "initiative" : "initiatives"} shown.
      </figcaption>
    </figure>
  );
}
