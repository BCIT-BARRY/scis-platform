import { afterEach, expect, test, vi } from "vitest";

const jar = vi.hoisted(() => new Map<string, string>());

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      jar.has(name) ? { name, value: jar.get(name) } : undefined,
    set: (name: string, value: string) => jar.set(name, value),
    delete: (name: string) => jar.delete(name),
  }),
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("not-found");
  },
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));

const { requireAdmin, startLocalSession } = await import("./auth");
const { createUser } = await import("./data/users");

afterEach(() => {
  jar.clear();
  vi.unstubAllEnvs();
});

const signUp = async (
  email: string,
  emailConfirmed: boolean,
  role: "supporter" | "organizer" = "supporter",
) => {
  const user = await createUser({
    name: "Pat Lee",
    email,
    role,
    postalCode: "",
    emailConfirmed,
  });
  await startLocalSession(user.id);
  return user;
};

test("a signed out visitor gets a 404", async () => {
  await expect(requireAdmin()).rejects.toThrow("not-found");
});

test.each(["supporter", "organizer"] as const)(
  "a %s outside ADMIN_EMAILS gets a 404",
  async (role) => {
    vi.stubEnv("ADMIN_EMAILS", "staff.gate@example.org");
    await signUp(`${role}.gate@example.org`, true, role);
    await expect(requireAdmin()).rejects.toThrow("not-found");
  },
);

test("an ADMIN_EMAILS address with an unconfirmed email gets a 404", async () => {
  vi.stubEnv("ADMIN_EMAILS", "unconfirmed.gate@example.org");
  await signUp("unconfirmed.gate@example.org", false);
  await expect(requireAdmin()).rejects.toThrow("not-found");
});

test("a confirmed ADMIN_EMAILS address is a Site Admin", async () => {
  vi.stubEnv("ADMIN_EMAILS", "Confirmed.Gate@example.org");
  const created = await signUp("confirmed.gate@example.org", true);
  const admin = await requireAdmin();
  expect(admin.id).toBe(created.id);
  expect(admin.role).toBe("admin");
});
