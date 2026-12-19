import { z } from 'zod';

export const createKamarSchema = z.object({
  nomor: z.string().min(1, 'Nomor kamar harus diisi'),
  harga: z.number().int().positive('Harga harus angka positif'),
  fasilitas: z.string().optional(),
  status: z.enum(['KOSONG', 'TERISI']).default('KOSONG'),
});

export const updateKamarSchema = createKamarSchema.partial();

export type CreateKamarInput = z.infer<typeof createKamarSchema>;
export type UpdateKamarInput = z.infer<typeof updateKamarSchema>;