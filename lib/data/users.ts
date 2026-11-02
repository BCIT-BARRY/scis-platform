import type { Role } from "@/lib/domain/catalog";
import { unsubscribeAddress } from "@/lib/unsubscribe";
import { repo, type User } from "./index";

export const getUser = (id: string) => repo.getUser(id);

export const findUserByEmail = (email: string) => repo.findUserByEmail(email);

export async function unsubscribeUpdates(token: string) {
  const address = unsubscribeAddress(token);
  if (!address) return false;
  await repo.suppressEmail(address);
  const user = await repo.findUserByEmail(address);
  if (user) await repo.updateUser(user.id, { emailUpdates: false });
  return true;
}

const adminEmails = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

export function createUser(input: {
  id?: string;
  name: string;
  email: string;
  role: Exclude<Role, "admin">;
  postalCode: string;
  passwordHash?: string | null;
  emailConfirmed: boolean;
}) {
  const { emailConfirmed, ...fields } = input;
  const role: Role =
    emailConfirmed && adminEmails().includes(input.email.toLowerCase())
      ? "admin"
      : input.role;
  return repo.createUser({ ...fields, role });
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
    await repo.setUserAccess(user.id, { role: "organizer" });
  }
}

export const setPasswordHash = (userId: string, passwordHash: string) =>
  repo.updateUser(userId, { passwordHash });
