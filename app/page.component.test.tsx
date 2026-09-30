import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Home from "./page";

test("renders SCIS heading and team credit", () => {
  render(<Home />);

  expect(
    screen.getByRole("heading", { level: 1, name: "SCIS Platform" }),
  ).toBeInTheDocument();
  expect(screen.getByText("BCIT ACIT 3900 Team 6")).toBeInTheDocument();
});
