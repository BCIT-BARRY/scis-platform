import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import type { Initiative } from "@/lib/data";
import { InitiativeMap, project } from "./InitiativeMap";

vi.mock("@/lib/services", () => ({ mapsKey: undefined }));

const initiative = (id: string, lat: number | null, lng: number | null) =>
  ({
    id,
    name: `Initiative ${id}`,
    city: "Victoria, BC",
    stage: "interest",
    lat,
    lng,
  }) as Initiative;

test("without a maps key the schematic map lists every located initiative", () => {
  const a = initiative("a", 48.4, -123.3);
  const b = initiative("b", 48.6, -123.5);
  const unplaced = initiative("c", null, null);

  render(<InitiativeMap initiatives={[a]} allInitiatives={[a, b, unplaced]} />);

  expect(
    screen.getByRole("link", { name: "Initiative a, Victoria, BC" }),
  ).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /Initiative b/ })).toBeNull();
  expect(screen.getByText(/1 initiative shown/)).toBeInTheDocument();
  expect(screen.queryByText(/Initiative c/)).toBeNull();
});

test("the schematic map renders nothing when no initiative has coordinates", () => {
  const { container } = render(
    <InitiativeMap
      initiatives={[initiative("c", null, null)]}
      allInitiatives={[initiative("c", null, null)]}
    />,
  );

  expect(container).toBeEmptyDOMElement();
});

test("projection keeps every point inside the drawing", () => {
  const points = [
    { lat: 48.4, lng: -123.3 },
    { lat: 49.2, lng: -123.1 },
    { lat: 50.1, lng: -125.2 },
  ];
  const toPoint = project(points);

  for (const point of points) {
    const { x, y } = toPoint(point);
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThanOrEqual(400);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(440);
  }
});
