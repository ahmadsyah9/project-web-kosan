import type { User as ApiUser } from "../services/authServices";
import type { Account } from "../lib/kosanStore";

/**
 * Pengguna yang sedang login bisa berasal dari API backend (id number,
 * role ADMIN/PENYEWA) atau dari akun demo yang tersimpan di localStorage
 * (id string, role admin/tenant).
 */
export type AppUser = ApiUser | Account;

export function isAdminUser(user: AppUser | null): boolean {
  if (!user) return false;
  return user.role === "ADMIN" || user.role === "admin";
}
