import { afterEach, expect, test, vi } from "vitest";
import { emptyDb, memoryRepo } from "./memory";

afterEach(() => vi.unstubAllEnvs());

const input = {
  name: "Sam",
  email: "sam@example.test",
  role: "supporter" as const,
  postalCode: "V8X 2P6",
};

test("updateUser cannot set role or suspended", async () => {
  const repo = memoryRepo(emptyDb());
  const user = await repo.createUser(input);

  // @ts-expect-error role is not an editable profile field
  await repo.updateUser(user.id, { role: "admin" });
  // @ts-expect-error suspended is not an editable profile field
  await repo.updateUser(user.id, { suspended: true });

  await repo.setUserAccess(user.id, { role: "organizer" });
  expect((await repo.getUser(user.id))?.role).toBe("organizer");
});

test.each([
  [true, "admin"],
  [false, "supporter"],
])(
  "ADMIN_EMAILS with confirmed email %s gives role %s",
  async (emailConfirmed, role) => {
    vi.stubEnv("ADMIN_EMAILS", "sam+true@example.test, Sam+false@example.test");
    vi.stubEnv("DATABASE_URL", "");
    const { createUser } = await import("./users");
    const user = await createUser({
      ...input,
      email: `sam+${emailConfirmed}@example.test`,
      emailConfirmed,
    });
    expect(user.role).toBe(role);
  },
);
