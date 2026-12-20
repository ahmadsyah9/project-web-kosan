import type { User as ApiUser } from "../services/authServices";
import type { Account } from "../lib/kosanStore";

/**
 * Pengguna yang sedang login bisa berasal dari API backend (id number,
 * role ADMIN/PENYEWA) atau dari akun demo yang tersimpan di localStorage
 * (id string, role admin/tenant).
 */
export type AppUser = ApiUser | Account;

export interface User extends ApiUser {
  id: number;
  nama: string;
  email: string;
  noHp?: string | null;
  noKtp?: string | null;
  alamat?: string | null;
  role: 'ADMIN' | 'PENYEWA';
  status?: 'PENDING_DATA' | 'PROFILE_COMPLETE' | 'ACTIVE_TENANT' | 'INACTIVE';
}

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
