import { z } from 'zod';

export const createSewaSchema = z.object({
  kamarId: z.number().int().positive('Kamar ID harus angka positif'),
  tanggalMulai: z.string().datetime('Tanggal mulai harus format ISO 8601'),
  tanggalSelesai: z.string().datetime('Tanggal selesai harus format ISO 8601'),
});

export const updateSewaSchema = createSewaSchema.partial();

export const createBookingSchema = z.object({
  nama: z.string().min(3, 'Nama minimal 3 karakter'),
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  noHp: z.string().min(10, 'Nomor HP minimal 10 digit'),
  noKtp: z.string().optional().nullable(),
  kamarId: z.number().int().positive('Kamar ID harus angka positif'),
  tanggalMulai: z.string().datetime('Tanggal mulai harus format ISO 8601'),
  tanggalSelesai: z.string().datetime('Tanggal selesai harus format ISO 8601'),
});

export type CreateSewaInput = z.infer<typeof createSewaSchema>;
export type UpdateSewaInput = z.infer<typeof updateSewaSchema>;
export type CreateBookingInput = z.infer<typeof createBookingSchema>;