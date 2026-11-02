import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import {
  EmailField,
  NameField,
  PasswordField,
  PostalCodeField,
} from "@/components/ui/fields";
import {
  ActionForm,
  SubmitButton,
  TextArea,
  type SuccessControls,
} from "@/components/ui/form";
import { FormSuccess } from "@/components/ui/FormSuccess";
import type { FormState } from "@/lib/forms";
import { newPasswordSchema, signupSchema } from "@/lib/validation";

const idle = async (): Promise<FormState> => ({ status: "idle" });

function Signup({
  action = vi.fn(idle),
}: {
  action?: () => Promise<FormState>;
}) {
  return (
    <ActionForm action={action} schema={signupSchema}>
      <NameField />
      <EmailField />
      <PasswordField showRules />
      <PostalCodeField required={false} />
      <SubmitButton>Create account</SubmitButton>
    </ActionForm>
  );
}

const type = (control: HTMLElement, value: string) =>
  fireEvent.input(control, { target: { value } });

test("the password toggle reveals the text without submitting the form", () => {
  const action = vi.fn(idle);
  render(<Signup action={action} />);
  const password = screen.getByLabelText("Password");
  const toggle = screen.getByRole("button", { name: "Show password" });

  expect(password).toHaveAttribute("type", "password");
  expect(password).toHaveAttribute("autocomplete", "new-password");
  expect(toggle).toHaveAttribute("type", "button");
  expect(toggle).toHaveAttribute("aria-pressed", "false");

  fireEvent.click(toggle);

  expect(password).toHaveAttribute("type", "text");
  expect(screen.getByRole("button", { name: "Hide password" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(action).not.toHaveBeenCalled();
});

test("the password requirement list updates as you type", () => {
  render(<Signup />);
  const item = screen.getByText("At least 8 characters").closest("li");

  expect(item).toHaveAttribute("data-state", "idle");
  type(screen.getByLabelText("Password"), "12345678");
  expect(item).toHaveAttribute("data-state", "met");
});

test("caps lock raises a warning that clears on blur", () => {
  render(<Signup />);
  const password = screen.getByLabelText("Password");

  fireEvent.keyDown(password, { key: "A", modifierCapsLock: true });
  expect(screen.getByText("Caps Lock is on")).toBeInTheDocument();

  fireEvent.blur(password);
  expect(screen.queryByText("Caps Lock is on")).toBeNull();
});

test("email fields set the mobile keyboard and drop whitespace as it is typed", () => {
  render(<Signup />);
  const email = screen.getByLabelText("Email");

  expect(email).toHaveAttribute("type", "email");
  expect(email).toHaveAttribute("inputmode", "email");
  expect(email).toHaveAttribute("autocapitalize", "none");
  expect(email).toHaveAttribute("autocorrect", "off");
  expect(email).toHaveAttribute("spellcheck", "false");
  expect(email).toHaveAttribute("autocomplete", "email");

  const space = new InputEvent("beforeinput", {
    data: " ",
    inputType: "insertText",
    cancelable: true,
  });
  email.dispatchEvent(space);
  expect(space.defaultPrevented).toBe(true);

  type(email, "jamie @ example .com");
  expect(email).toHaveValue("jamie@example.com");
});

test("a pasted address loses its whitespace", () => {
  render(<Signup />);
  const email = screen.getByLabelText("Email");

  type(email, " jamie@example.com\n");

  expect(email).toHaveValue("jamie@example.com");
});

test("postal codes uppercase and gain their space while typing", () => {
  render(<Signup />);
  const postal = screen.getByLabelText(/Postal code/);

  expect(postal).toHaveAttribute("maxlength", "7");
  expect(postal).toHaveAttribute("autocapitalize", "characters");
  type(postal, "v8x2p6");

  expect(postal).toHaveValue("V8X 2P6");
});

test("names collapse repeated spaces on blur", () => {
  render(<Signup />);
  const name = screen.getByLabelText("Full name");

  type(name, "  Jamie    Lee ");
  fireEvent.blur(name);

  expect(name).toHaveValue("Jamie Lee");
});

test("a field shows its error after blur and clears it live once fixed", () => {
  const { container } = render(<Signup />);
  const email = screen.getByLabelText("Email");
  const shown = () => container.querySelectorAll(".field-error");

  type(email, "nope");
  expect(shown()).toHaveLength(0);

  fireEvent.blur(email);
  expect(shown()).toHaveLength(1);
  expect(shown()[0]).toHaveTextContent("Enter a valid email address");
  expect(email).toHaveAttribute("aria-invalid", "true");
  expect(email.getAttribute("aria-describedby")).toContain(shown()[0].id);

  type(email, "jamie@example.com");
  expect(shown()).toHaveLength(0);
  expect(email).not.toHaveAttribute("aria-invalid");
});

test("submitting with errors blocks the action, focuses the first invalid field and announces", () => {
  const action = vi.fn(idle);
  render(<Signup action={action} />);

  fireEvent.click(screen.getByRole("button", { name: "Create account" }));

  expect(action).not.toHaveBeenCalled();
  expect(screen.getByLabelText("Full name")).toHaveFocus();
  expect(screen.getByText("Please enter your name")).toBeInTheDocument();
  expect(screen.getByText("Enter your email address")).toBeInTheDocument();
  expect(
    screen.getByText("Please fix the 3 highlighted fields."),
  ).toBeInTheDocument();
});

test("the confirm field reports when the passwords match", () => {
  render(
    <ActionForm action={idle} schema={newPasswordSchema}>
      <PasswordField label="New password" showRules />
      <PasswordField
        name="confirm"
        label="Confirm new password"
        matches="password"
      />
    </ActionForm>,
  );

  type(screen.getByLabelText("New password"), "12345678");
  type(screen.getByLabelText("Confirm new password"), "1234567");
  expect(screen.queryByText("Passwords match")).toBeNull();

  type(screen.getByLabelText("Confirm new password"), "12345678");
  expect(screen.getByText("Passwords match")).toBeInTheDocument();
});

test("a text area counts characters only near its limit", () => {
  render(
    <ActionForm action={idle}>
      <TextArea name="message" label="Message" maxLength={10} />
    </ActionForm>,
  );
  const message = screen.getByLabelText("Message");

  type(message, "1234567");
  expect(screen.queryByText("7 / 10")).toBeNull();

  type(message, "12345678");
  expect(screen.getByText("8 / 10")).toBeInTheDocument();
});

test("a successful submit shows the success state with the heading focused", async () => {
  const action = vi.fn(async (): Promise<FormState> => ({
    status: "success",
    message: "jamie@example.com",
    values: { email: "jamie@example.com" },
  }));
  render(
    <ActionForm
      action={action}
      success={(email, controls: SuccessControls) => (
        <FormSuccess icon="mail" title="Check your inbox">
          <p>Sent to {email}</p>
          <button type="button" onClick={() => controls.reset({}, "email")}>
            try again
          </button>
        </FormSuccess>
      )}
    >
      <EmailField defaultValue="jamie@example.com" />
      <SubmitButton>Send</SubmitButton>
    </ActionForm>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Send" }));
  const heading = await screen.findByRole("heading", {
    name: "Check your inbox",
  });
  await waitFor(() => expect(heading).toHaveFocus());

  fireEvent.click(screen.getByRole("button", { name: "try again" }));
  expect(screen.getByLabelText("Email")).toHaveValue("jamie@example.com");
  await waitFor(() => expect(screen.getByLabelText("Email")).toHaveFocus());
});
