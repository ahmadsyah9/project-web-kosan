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