import { beforeEach, expect, test, vi } from "vitest";
import { repo } from "@/lib/data";
import { initialFormState } from "@/lib/forms";
import { verifyPassword } from "@/lib/password";
import {
  confirmLinkAction,
  logInAction,
  requestResetAction,
  resendConfirmationAction,
  signUpAction,
  updatePasswordAction,
} from "./auth";

const jar = vi.hoisted(() => new Map<string, string>());
const supabase = vi.hoisted(() => ({
  mode: "local" as "local" | "supabase",
  signUp: vi.fn(),
  signInWithPassword: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  resend: vi.fn(),
  updateUser: vi.fn(),
  getUser: vi.fn(),
  verifyOtp: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      jar.has(name) ? { name, value: jar.get(name) } : undefined,
    set: (name: string, value: string) => jar.set(name, value),
    delete: (name: string) => jar.delete(name),
  }),
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
  notFound: () => {
    throw new Error("not-found");
  },
}));
vi.mock("@/lib/supabase", () => ({
  authMode: () => supabase.mode,
  supabaseServer: async () => ({ auth: supabase }),
}));

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};

const signup = {
  role: "supporter",
  name: "Pat Lee",
  email: "pat@example.test",
  password: "correct horse",
  postalCode: "V8X 2P6",
};

const redirectsTo = async (run: Promise<unknown>) => {
  const error = await run.then(
    () => null,
    (e: unknown) => e,
  );
  return error instanceof Error ? error.message : null;
};

let counter = 0;
const unique = () => `user${counter++}@example.test`;

beforeEach(() => {
  jar.clear();
  supabase.mode = "local";
  vi.unstubAllEnvs();
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.example.org");
  for (const mock of [
    supabase.signUp,
    supabase.signInWithPassword,
    supabase.resetPasswordForEmail,
    supabase.resend,
    supabase.updateUser,
    supabase.getUser,
    supabase.verifyOtp,
  ]) {
    mock.mockReset();
  }
});

test("signup rejects a password under 8 characters", async () => {
  const state = await signUpAction(
    initialFormState,
    form({ ...signup, email: unique(), password: "short" }),
  );

  expect(state.status).toBe("error");
  expect(state.errors?.password).toBe("Use at least 8 characters");
  expect(state.values?.password).toBe("");
});

test("local signup stores a hashed password, starts a session and lands on the dashboard", async () => {
  const email = unique();

  expect(
    await redirectsTo(
      signUpAction(initialFormState, form({ ...signup, email })),
    ),
  ).toBe("redirect:/dashboard");

  const user = await repo.findUserByEmail(email);
  expect(user?.passwordHash).not.toContain(signup.password);
  expect(verifyPassword(signup.password, user?.passwordHash ?? null)).toBe(
    true,
  );
  expect(jar.get("scis_session")).toContain(user?.id);
});

test("local signup refuses a taken email", async () => {
  const email = unique();
  await redirectsTo(signUpAction(initialFormState, form({ ...signup, email })));

  const state = await signUpAction(
    initialFormState,
    form({ ...signup, email }),
  );

  expect(state.errors?.email).toBe("This email is already registered");
});

test("supabase signup sends the confirmation callback and never creates a profile", async () => {
  supabase.mode = "supabase";
  supabase.signUp.mockResolvedValue({
    data: { user: { id: "auth-id" }, session: null },
    error: null,
  });
  const email = unique();

  const state = await signUpAction(
    initialFormState,
    form({ ...signup, email, role: "organizer" }),
  );

  expect(supabase.signUp).toHaveBeenCalledWith({
    email,
    password: signup.password,
    options: {
      emailRedirectTo: "https://site.example.org/auth/callback",
      data: { name: "Pat Lee", role: "organizer", postalCode: "V8X 2P6" },
    },
  });
  expect(state).toEqual({
    status: "success",
    message: email,
    values: expect.objectContaining({ email, password: "" }),
  });
  expect(await repo.findUserByEmail(email)).toBeUndefined();
});

test("supabase signup hides provider errors and never echoes the password", async () => {
  supabase.mode = "supabase";
  supabase.signUp.mockResolvedValue({
    data: { user: null, session: null },
    error: { code: "unexpected_failure", message: "db host 10.0.0.4 refused" },
  });

  const state = await signUpAction(
    initialFormState,
    form({ ...signup, email: unique() }),
  );

  expect(state.status).toBe("error");
  expect(state.message).not.toContain("10.0.0.4");
  expect(state.values?.password).toBe("");
});

test("local login rejects a wrong password", async () => {
  const email = unique();
  await redirectsTo(signUpAction(initialFormState, form({ ...signup, email })));
  jar.clear();

  const state = await logInAction(
    initialFormState,
    form({ email, password: "wrong password" }),
  );

  expect(state.message).toBe("That email and password do not match.");
  expect(jar.size).toBe(0);
});

test("local login honours a same site next path only", async () => {
  const email = unique();
  await redirectsTo(signUpAction(initialFormState, form({ ...signup, email })));

  expect(
    await redirectsTo(
      logInAction(
        initialFormState,
        form({ email, password: signup.password, next: "/profile" }),
      ),
    ),
  ).toBe("redirect:/profile");
  expect(
    await redirectsTo(
      logInAction(
        initialFormState,
        form({ email, password: signup.password, next: "//evil.example" }),
      ),
    ),
  ).toBe("redirect:/dashboard");
});

test("supabase login tells an unconfirmed member to confirm first", async () => {
  supabase.mode = "supabase";
  supabase.signInWithPassword.mockResolvedValue({
    error: { code: "email_not_confirmed", message: "Email not confirmed" },
  });

  const state = await logInAction(
    initialFormState,
    form({ email: "pat@example.test", password: "whatever" }),
  );

  expect(state.message).toContain("Confirm your email first");
});

test("supabase reset points the link at the callback and the update page", async () => {
  supabase.mode = "supabase";

  const state = await requestResetAction(
    initialFormState,
    form({ email: "pat@example.test" }),
  );

  expect(supabase.resetPasswordForEmail).toHaveBeenCalledWith(
    "pat@example.test",
    {
      redirectTo:
        "https://site.example.org/auth/callback?next=%2Freset-password%2Fupdate",
    },
  );
  expect(state).toEqual({
    status: "success",
    message: "pat@example.test",
    values: { email: "pat@example.test" },
  });
});

test("supabase resend sends a new signup email to the same address", async () => {
  supabase.mode = "supabase";
  supabase.resend.mockResolvedValue({ error: null });

  const state = await resendConfirmationAction(
    initialFormState,
    form({ email: "pat@example.test" }),
  );

  expect(supabase.resend).toHaveBeenCalledWith({
    type: "signup",
    email: "pat@example.test",
    options: { emailRedirectTo: "https://site.example.org/auth/callback" },
  });
  expect(state.status).toBe("success");
  expect(state.message).toBe("We sent a new email to pat@example.test.");
});

test("supabase resend gives the same reply when Supabase refuses", async () => {
  supabase.mode = "supabase";
  supabase.resend.mockResolvedValue({ error: { message: "User not found" } });

  const state = await resendConfirmationAction(
    initialFormState,
    form({ email: "nobody@example.test" }),
  );

  expect(state.status).toBe("success");
  expect(state.message).toBe("We sent a new email to nobody@example.test.");
});

test("local reset gives the same reply without calling Supabase", async () => {
  const state = await requestResetAction(
    initialFormState,
    form({ email: "nobody@example.test" }),
  );

  expect(state.status).toBe("success");
  expect(supabase.resetPasswordForEmail).not.toHaveBeenCalled();
});

test("password update sends a signed out visitor to log in", async () => {
  expect(
    await redirectsTo(
      updatePasswordAction(
        initialFormState,
        form({ password: "new password", confirm: "new password" }),
      ),
    ),
  ).toBe("redirect:/login?next=%2Freset-password%2Fupdate");
});

test("local password update replaces the hash for the signed in member", async () => {
  const email = unique();
  await redirectsTo(signUpAction(initialFormState, form({ ...signup, email })));

  expect(
    await redirectsTo(
      updatePasswordAction(
        initialFormState,
        form({ password: "new password", confirm: "new password" }),
      ),
    ),
  ).toBe("redirect:/dashboard");

  const user = await repo.findUserByEmail(email);
  expect(verifyPassword("new password", user?.passwordHash ?? null)).toBe(true);
});

test.each([
  ["/admin", "redirect:/admin"],
  ["https://evil.example", "redirect:/dashboard"],
])("password update sends %s to %s", async (next, destination) => {
  await redirectsTo(
    signUpAction(initialFormState, form({ ...signup, email: unique() })),
  );

  expect(
    await redirectsTo(
      updatePasswordAction(
        initialFormState,
        form({ password: "new password", confirm: "new password", next }),
      ),
    ),
  ).toBe(destination);
});

test("password update needs matching passwords", async () => {
  const email = unique();
  await redirectsTo(signUpAction(initialFormState, form({ ...signup, email })));

  const state = await updatePasswordAction(
    initialFormState,
    form({ password: "new password", confirm: "other password" }),
  );

  expect(state.errors?.confirm).toBe("Passwords do not match");
});

test("supabase password update calls updateUser for the session member", async () => {
  const member = await repo.createUser({
    name: "Sam",
    email: unique(),
    role: "supporter",
    postalCode: "",
  });
  supabase.mode = "supabase";
  supabase.getUser.mockResolvedValue({
    data: { user: { id: member.id, email: member.email } },
  });
  supabase.updateUser.mockResolvedValue({ error: null });

  expect(
    await redirectsTo(
      updatePasswordAction(
        initialFormState,
        form({ password: "new password", confirm: "new password" }),
      ),
    ),
  ).toBe("redirect:/dashboard");
  expect(supabase.updateUser).toHaveBeenCalledWith({
    password: "new password",
  });
});

test("a confirm link verifies only on submit and goes to next", async () => {
  supabase.mode = "supabase";
  supabase.verifyOtp.mockResolvedValue({ error: null });
  await expect(
    redirectsTo(
      confirmLinkAction(
        form({
          token_hash: "abc",
          type: "recovery",
          next: "/reset-password/update",
        }),
      ),
    ),
  ).resolves.toBe("redirect:/reset-password/update");
  expect(supabase.verifyOtp).toHaveBeenCalledWith({
    type: "recovery",
    token_hash: "abc",
  });
});

test("a used confirm link goes to log in with an error and keeps next", async () => {
  supabase.mode = "supabase";
  supabase.verifyOtp.mockResolvedValue({ error: { code: "otp_expired" } });
  await expect(
    redirectsTo(
      confirmLinkAction(
        form({ token_hash: "abc", type: "email", next: "/dashboard" }),
      ),
    ),
  ).resolves.toBe("redirect:/login?error=link&next=%2Fdashboard");
});

test("a confirm link refuses an unknown type and an open redirect", async () => {
  supabase.mode = "supabase";
  supabase.verifyOtp.mockResolvedValue({ error: null });
  await expect(
    redirectsTo(confirmLinkAction(form({ token_hash: "abc", type: "sms" }))),
  ).resolves.toBe("redirect:/login?error=link&next=%2Fdashboard");
  expect(supabase.verifyOtp).not.toHaveBeenCalled();
  await expect(
    redirectsTo(
      confirmLinkAction(
        form({ token_hash: "abc", type: "email", next: "//evil.test" }),
      ),
    ),
  ).resolves.toBe("redirect:/dashboard");
});

test("a flooded email gets the normal reply and no reset is sent", async () => {
  supabase.mode = "supabase";
  vi.stubEnv("THROTTLE_EMAIL_MAX", "0");

  const state = await requestResetAction(
    initialFormState,
    form({ email: "flooded@example.test" }),
  );

  expect(state.status).toBe("success");
  expect(state.message).toBe("flooded@example.test");
  expect(supabase.resetPasswordForEmail).not.toHaveBeenCalled();
});
