import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { SignUpForm } from "./AuthForms";

const actions = vi.hoisted(() => ({
  signUpAction: vi.fn(async () => ({
    status: "success" as const,
    message: "pat@example.test",
    values: { email: "pat@example.test" },
  })),
  resendConfirmationAction: vi.fn(async () => ({
    status: "success" as const,
    message: "We sent a new email to pat@example.test.",
  })),
}));

vi.mock("@/app/actions/auth", () => ({
  ...actions,
  logInAction: vi.fn(),
  requestResetAction: vi.fn(),
  updatePasswordAction: vi.fn(),
}));

test("sending a new confirmation email stays on the confirmation screen", async () => {
  render(<SignUpForm defaultRole="supporter" />);
  const type = (label: string, value: string) =>
    fireEvent.input(screen.getByLabelText(label), { target: { value } });
  type("Full name", "Pat Lee");
  type("Email", "pat@example.test");
  type("Password", "correct horse");
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));
  await screen.findByRole("heading", { name: "Check your inbox" });

  fireEvent.click(screen.getByRole("button", { name: "Send a new email" }));

  await screen.findByText("We sent a new email to pat@example.test.");
  const [[, data]] = actions.resendConfirmationAction.mock.calls as unknown as [
    [unknown, FormData],
  ];
  expect(data.get("email")).toBe("pat@example.test");
  expect(
    screen.getByRole("heading", { name: "Check your inbox" }),
  ).toBeVisible();
  expect(screen.queryByLabelText("Password")).toBeNull();
});
