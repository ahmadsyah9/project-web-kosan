// User types
export interface User {
  id: number;
  nama: string;
  email: string;
  password: string;
  noHp: string | null;
  noKtp: string | null;
  alamat: string | null;
  pekerjaan: string | null;
  role: 'ADMIN' | 'PENYEWA';
  status: 'PENDING_DATA' | 'PROFILE_COMPLETE' | 'ACTIVE_TENANT' | 'INACTIVE';
  createdAt: Date;
  updatedAt: Date;
}
// Kamar types
export interface Kamar {
  id: number;
  nomor: string;
  harga: number;
  fasilitas?: string | null;
  status: 'KOSONG' | 'TERISI';
  createdAt: Date;
}

// Sewa types
export interface Sewa {
  id: number;
  userId: number;
  kamarId: number;
  tanggalMulai: Date;
  tanggalSelesai: Date;
  status: 'AKTIF' | 'SELESAI';
  createdAt: Date;
}

// Tagihan types
export interface Tagihan {
  id: number;
  sewaId: number;
  jenis: string;
  kamarNomor?: string;
  jumlah: number;
  jatuhTempo: Date;
  status: 'BELUM_LUNAS' | 'LUNAS';
  createdAt: Date;
}

// Pembayaran types
export interface Pembayaran {
  id: number;
  tagihanId: number;
  namaPenyewa?: string;
  kamarNomor?: string;
  jumlah: number;
  metode: 'TRANSFER_BANK' | 'E_WALLET' | 'QRIS' | 'TUNAI';
  status: 'PENDING' | 'MENUNGGU_VERIFIKASI' | 'SUKSES' | 'GAGAL';
  buktiTransfer?: string | null;
  catatanAdmin?: string | null;
  tanggalBayar?: Date | null;
  approvedBy?: number | null;
  approvedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Booking types
export interface Booking {
  id: number;
  userId: number;
  kamarId: number;
  tanggalMasuk: Date;
  durasiButlan: number;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  buktiPembayaran?: string | null;
  catatan?: string | null;
  approvedBy?: number | null;
  approvedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
export interface ApiResponse<T> {
  status: 'success' | 'error';
  message: string;
  data?: T;
}