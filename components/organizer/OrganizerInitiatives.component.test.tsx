import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import type { Initiative } from "@/lib/data/repo";
import { DEFAULT_THRESHOLDS } from "@/lib/domain/stages";
import { OrganizerInitiatives } from "./OrganizerInitiatives";

const initiative = (patch: Partial<Initiative>): Initiative => ({
  id: "test-library",
  name: "Test Library",
  type: "things",
  stage: "interest",
  status: "published",
  city: "Victoria, BC",
  lat: null,
  lng: null,
  description: "",
  ownerId: "owner",
  proposer: { name: "Owner", email: "owner@example.test" },
  supporters: 0,
  raisedCents: 0,
  featured: false,
  advancementRequested: false,
  flagged: false,
  createdAt: new Date("2026-11-01"),
  ...patch,
});

const row = (patch: Partial<Initiative>, thresholds = DEFAULT_THRESHOLDS) => {
  render(
    <OrganizerInitiatives
      initiatives={[initiative(patch)]}
      thresholds={thresholds}
    />,
  );
  return screen.getByRole("listitem");
};

test("links each initiative to its manage page", () => {
  const item = row({ supporters: 48 });
  expect(
    within(item).getByRole("link", { name: "Test Library" }),
  ).toHaveAttribute("href", "/organizer/initiatives/test-library/manage");
});

test("shows progress and how many supporters are left", () => {
  const item = row({ supporters: 48 });
  expect(
    within(item).getByText("48 of 50 supporters · 2 to go"),
  ).toBeInTheDocument();
  expect(within(item).getByText("Early Interest")).toBeInTheDocument();
});

test("reads the goal from the saved thresholds", () => {
  const item = row({ supporters: 38 }, { interest: 40, forming: 300 });
  expect(
    within(item).getByText("38 of 40 supporters · 2 to go"),
  ).toBeInTheDocument();
});

test("highlights when advancement can be requested", () => {
  const item = row({ supporters: 50 });
  const ready = within(item).getByText(
    "Ready: request advancement to Community Formation",
  );
  expect(ready.tagName).toBe("STRONG");
});

test("shows a requested advancement", () => {
  const item = row({ supporters: 50, advancementRequested: true });
  expect(
    within(item).getByText("50 of 50 supporters · Advancement requested"),
  ).toBeInTheDocument();
});

test("shows a proposal's review status instead of progress", () => {
  const item = row({ status: "pending", supporters: 0 });
  expect(within(item).getByText("Under review")).toBeInTheDocument();
  expect(within(item).queryByText(/supporters/)).not.toBeInTheDocument();
});
