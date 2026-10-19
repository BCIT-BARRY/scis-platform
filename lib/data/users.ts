import type { Role } from "@/lib/domain/catalog";
import { authMode } from "@/lib/supabase";
import { repo, type User } from "./index";

export const getUser = (id: string) => repo.getUser(id);

export const findUserByEmail = (email: string) => repo.findUserByEmail(email);

const adminEmails = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

// Local auth never verifies email, so production grants admin only through Supabase sign up.
const verifiesEmail = () =>
  authMode === "supabase" || process.env.NODE_ENV !== "production";

export function createUser(input: {
  id?: string;
  name: string;
  email: string;
  role: Exclude<Role, "admin">;
  postalCode: string;
  passwordHash?: string | null;
}) {
  const role: Role =
    verifiesEmail() && adminEmails().includes(input.email.toLowerCase())
      ? "admin"
      : input.role;
  return repo.createUser({ ...input, role });
}

export function updateProfile(
  user: User,
  input: { name: string; postalCode: string; emailUpdates: boolean },
) {
  return repo.updateUser(user.id, input);
}

export const toggleSaved = (user: User, initiativeId: string) =>
  repo.toggleSaved(user.id, initiativeId);

export async function promoteToOrganizer(user: User) {
  if (user.role === "supporter") {
    await repo.updateUser(user.id, { role: "organizer" });
  }
}

export const setPasswordHash = (userId: string, passwordHash: string) =>
  repo.updateUser(userId, { passwordHash });
