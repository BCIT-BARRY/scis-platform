import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { StageTrack } from "./StageTrack";

test("marks the current stage and labels completed ones", () => {
  render(
    <StageTrack
      current="forming"
      thresholds={{ interest: 40, forming: 250 }}
    />,
  );
  const steps = screen.getAllByRole("listitem");

  expect(steps).toHaveLength(4);
  expect(steps[1]).toHaveAttribute("aria-current", "step");
  expect(within(steps[0]).getByText(", complete")).toBeInTheDocument();
  expect(within(steps[0]).getByText("40 names")).toBeInTheDocument();
  expect(within(steps[1]).getByText("250 supporters")).toBeInTheDocument();
});
