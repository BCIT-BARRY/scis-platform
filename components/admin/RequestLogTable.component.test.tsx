import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { RequestLogTable, type RequestLogRow } from "./RequestLogTable";

const row = (patch: Partial<RequestLogRow>): RequestLogRow => ({
  id: "1",
  createdAt: new Date("2026-10-30T18:00:00Z"),
  method: "GET",
  path: "/admin",
  status: 200,
  ip: "203.0.113.7",
  userAgent: "Mozilla/5.0",
  email: null,
  ...patch,
});

test("each request is a row with the user email masked", () => {
  render(
    <RequestLogTable
      rows={[
        row({ id: "1", email: "pat@example.test" }),
        row({ id: "2", path: "/login", status: 404, ip: null }),
      ]}
    />,
  );

  const [, first, second] = screen.getAllByRole("row");
  expect(within(first).getByText("p***@example.test")).toBeVisible();
  expect(screen.queryByText("pat@example.test")).toBeNull();
  expect(within(first).getByText("/admin")).toBeVisible();
  expect(within(first).getByText("203.0.113.7")).toBeVisible();
  expect(within(second).getByText("404")).toBeVisible();
  expect(within(second).getByText("Signed out")).toBeVisible();
  expect(within(second).getByText("Unknown", { selector: "td" })).toBeVisible();
});

test("no rows shows an empty state", () => {
  render(<RequestLogTable rows={[]} />);

  expect(screen.getByText("No requests found")).toBeVisible();
  expect(screen.queryByRole("table")).toBeNull();
});
