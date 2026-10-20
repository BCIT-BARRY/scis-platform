import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { CtaLink } from "./CtaLink";

test("account routes render as a disabled label with one Coming soon tag", () => {
  render(<CtaLink href="/signup?role=organizer">Create account</CtaLink>);

  expect(screen.queryByRole("link")).toBeNull();
  expect(screen.getAllByText("Coming soon")).toHaveLength(1);
});

test("built routes stay links", () => {
  render(<CtaLink href="/initiatives">Browse</CtaLink>);

  expect(screen.getByRole("link", { name: "Browse" })).toHaveAttribute(
    "href",
    "/initiatives",
  );
});
