import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { CtaLink } from "./CtaLink";

test.each([
  "/organizer/initiatives/new",
  "/admin",
  "/organizer?tab=queue",
  "/login",
  "/signup?role=organizer",
  "/dashboard",
  "/initiatives",
])("route %s renders as a link", (href) => {
  render(<CtaLink href={href}>Go</CtaLink>);

  expect(screen.getByRole("link", { name: "Go" })).toHaveAttribute(
    "href",
    href,
  );
  expect(screen.queryByText("Coming soon")).toBeNull();
});
