import type { Account } from "../lib/kosanStore";

/**
 * Pengguna yang sedang login
 */
export interface User {
  id: number;
  email: string;
  nama: string;
  noHp?: string | null;
  noKtp?: string | null;
  alamat?: string | null;
  role: 'ADMIN' | 'PENYEWA';
  status?: 'PENDING_DATA' | 'PROFILE_COMPLETE' | 'ACTIVE_TENANT' | 'INACTIVE';
}

export type AppUser = User | Account;

export interface Booking {
  id: number;
  userId: number;
  kamarId: number;
  tanggalMasuk: Date | string;
  durasiButlan: number;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  buktiPembayaran?: string | null;
  catatan?: string | null;
  approvedBy?: number | null;
  approvedAt?: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export function isAdminUser(user: AppUser | null): boolean {
  if (!user) return false;
  return user.role === "ADMIN" || user.role === "admin";
}

/**
 * Ambil nama tampilan dari AppUser (mendukung User.nama maupun Account.name)
 */
export function getUserDisplayName(
  user: AppUser | null | undefined,
  fallback = "Pengguna",
): string {
  if (!user) return fallback;
  if ("nama" in user && user.nama) return user.nama;
  if ("name" in user && user.name) return user.name;
  if ("username" in user && user.username) return user.username;
  return fallback;
}

/**
 * Ambil email dari AppUser (Account tidak punya email, jadi pakai username/id)
 */
export function getUserEmail(
  user: AppUser | null | undefined,
): string {
  if (!user) return "";
  if ("email" in user && user.email) return user.email;
  if ("username" in user && user.username) return user.username;
  return String(user.id ?? "");
}

export function getUserAvatarKey(user: AppUser | null | undefined): string {
  if (!user) return "guest";
  return `profile-avatar-${getUserEmail(user) || String(user.id)}`;
}

export function getUserAvatar(user: AppUser | null | undefined): string | null {
  if (!user) return null;
  try {
    return localStorage.getItem(getUserAvatarKey(user));
  } catch {
    return null;
  }
}