import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { CtaLink } from "./CtaLink";

test.each(["/organizer/initiatives/new", "/admin", "/organizer?tab=queue"])(
  "unbuilt portal route %s renders as a disabled label with one Coming soon tag",
  (href) => {
    render(<CtaLink href={href}>Open</CtaLink>);

    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getAllByText("Coming soon")).toHaveLength(1);
  },
);

test.each(["/login", "/signup?role=organizer", "/dashboard", "/initiatives"])(
  "built route %s stays a link",
  (href) => {
    render(<CtaLink href={href}>Go</CtaLink>);

    expect(screen.getByRole("link", { name: "Go" })).toHaveAttribute(
      "href",
      href,
    );
    expect(screen.queryByText("Coming soon")).toBeNull();
  },
);
