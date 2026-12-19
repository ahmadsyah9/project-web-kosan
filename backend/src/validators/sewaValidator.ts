import { z } from 'zod';

export const createSewaSchema = z.object({
  kamarId: z.number().int().positive('Kamar ID harus angka positif'),
  tanggalMulai: z.string().datetime('Tanggal mulai harus format ISO 8601'),
  tanggalSelesai: z.string().datetime('Tanggal selesai harus format ISO 8601'),
});

export const updateSewaSchema = createSewaSchema.partial();

export type CreateSewaInput = z.infer<typeof createSewaSchema>;
export type UpdateSewaInput = z.infer<typeof updateSewaSchema>;