import { beforeEach, expect, test, vi } from "vitest";
import { repo, type User } from "@/lib/data";
import { initialFormState } from "@/lib/forms";
import { updateProfileAction } from "./account";

const session = vi.hoisted(() => ({ user: null as User | null }));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth", () => ({
  requireUser: async () => session.user,
}));

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};

beforeEach(async () => {
  session.user = await repo.createUser({
    name: "Pat Lee",
    email: `pat${Date.now()}@example.test`,
    role: "supporter",
    postalCode: "",
  });
});

test("saves name, postal code and the email updates choice", async () => {
  const state = await updateProfileAction(
    initialFormState,
    form({ name: "Patricia Lee", postalCode: "v8x2p6" }),
  );

  expect(state.status).toBe("success");
  expect(await repo.getUser(session.user!.id)).toMatchObject({
    name: "Patricia Lee",
    postalCode: "V8X 2P6",
    emailUpdates: false,
  });
});

test("rejects an empty name and leaves the profile alone", async () => {
  const state = await updateProfileAction(
    initialFormState,
    form({ name: " ", postalCode: "" }),
  );

  expect(state.errors?.name).toBe("Please enter your name");
  expect((await repo.getUser(session.user!.id))?.name).toBe("Pat Lee");
});
