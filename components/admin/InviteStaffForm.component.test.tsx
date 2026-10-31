import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import type { FormState } from "@/lib/forms";
import { InviteStaffForm } from "./InviteStaffForm";

const invite = vi.hoisted(() => vi.fn());

vi.mock("@/app/actions/admin", () => ({ inviteStaffAction: invite }));

const type = (value: string) =>
  fireEvent.input(screen.getByLabelText("Staff email"), { target: { value } });
const send = () =>
  fireEvent.click(screen.getByRole("button", { name: "Send invite" }));
const sentTo = () => (invite.mock.calls[0][1] as FormData).get("email");

test("an invalid address is flagged and nothing is sent", () => {
  invite.mockReset();
  render(<InviteStaffForm />);

  type("not an email");
  send();

  expect(screen.getByText("Enter a valid email address")).toBeVisible();
  expect(screen.getByLabelText("Staff email")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  expect(invite).not.toHaveBeenCalled();
});

test("a sent invite shows the confirmation and clears the field", async () => {
  invite.mockReset().mockResolvedValue({
    status: "success",
    message: "Invite sent to pat@example.test.",
    values: { email: "" },
  } satisfies FormState);
  render(<InviteStaffForm />);

  type("pat@example.test");
  send();

  expect(await screen.findByRole("status")).toHaveTextContent(
    "Invite sent to pat@example.test.",
  );
  expect(sentTo()).toBe("pat@example.test");
  expect(screen.getByLabelText("Staff email")).toHaveValue("");
});

test("a failed invite keeps the address and shows the error", async () => {
  invite.mockReset().mockResolvedValue({
    status: "error",
    message: "We could not send the invite. Try again in a minute.",
    values: { email: "pat@example.test" },
  } satisfies FormState);
  render(<InviteStaffForm />);

  type("pat@example.test");
  send();

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "We could not send the invite",
  );
  expect(screen.getByLabelText("Staff email")).toHaveValue("pat@example.test");
});
