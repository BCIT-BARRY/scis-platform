import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Pagination } from "./Pagination";

const hrefFor = (page: number) => `/initiatives?q=tool&page=${page}`;

test("a middle page links to both neighbours and names the current page", () => {
  render(<Pagination page={2} pages={3} hrefFor={hrefFor} />);

  expect(screen.getByRole("navigation", { name: "Pagination" })).toBeTruthy();
  expect(
    screen.getByRole("link", { name: "Previous" }).getAttribute("href"),
  ).toBe("/initiatives?q=tool&page=1");
  expect(screen.getByRole("link", { name: "Next" }).getAttribute("href")).toBe(
    "/initiatives?q=tool&page=3",
  );
  expect(screen.getByText("Page 2 of 3").getAttribute("aria-current")).toBe(
    "page",
  );
});

test("the first page has no previous link", () => {
  render(<Pagination page={1} pages={2} hrefFor={hrefFor} />);
  expect(screen.queryByRole("link", { name: "Previous" })).toBeNull();
  expect(screen.getByRole("link", { name: "Next" })).toBeTruthy();
});

test("a single page renders nothing", () => {
  const { container } = render(
    <Pagination page={1} pages={1} hrefFor={hrefFor} />,
  );
  expect(container.innerHTML).toBe("");
});
