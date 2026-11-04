import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { CtaLink } from "./CtaLink";

test.each([
  "/organizer/initiatives/new",
  "/admin",
  "/organizer?tab=queue",
  "/signup?role=organizer",
  "/dashboard",
  "/initiatives",
])("%s renders as a link without a Coming soon tag", (href) => {
  render(<CtaLink href={href}>Go</CtaLink>);

  expect(screen.getByRole("link", { name: "Go" })).toHaveAttribute(
    "href",
    href,
  );
  expect(screen.queryByText("Coming soon")).toBeNull();
});
