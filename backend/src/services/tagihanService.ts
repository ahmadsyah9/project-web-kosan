import { db } from '../prisma/db.js';
import { Tagihan } from '../types/index.js';
import { AppError } from '../middlewares/errorHandler.js';

export class TagihanService {
  // GET all tagihan
  async getAllTagihan(): Promise<Tagihan[]> {
    try {
      const tagihan = await db.orm.public.Tagihan.all();
      return tagihan;
    } catch (error) {
      throw new AppError(500, 'Gagal mengambil data tagihan');
    }
  }

  // GET tagihan by ID
  async getTagihanById(id: number): Promise<Tagihan | null> {
    try {
      const tagihanArray = await (db.orm.public.Tagihan.where({ id }) as any).all();
      const tagihan: Tagihan | null = Array.isArray(tagihanArray) ? tagihanArray[0] : tagihanArray;

      if (!tagihan) {
        throw new AppError(404, 'Tagihan tidak ditemukan');
      }
      return tagihan;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal mengambil data tagihan');
    }
  }

  // GET tagihan by sewa ID
  async getTagihanBySewaId(sewaId: number): Promise<Tagihan[]> {
    try {
      const tagihan = await (db.orm.public.Tagihan.where({ sewaId }) as any).all();
      return Array.isArray(tagihan) ? tagihan : [tagihan];
    } catch (error) {
      throw new AppError(500, 'Gagal mengambil data tagihan');
    }
  }

  // GET tagihan by user ID (melalui sewa)
  async getTagihanByUserId(userId: number): Promise<Tagihan[]> {
    try {
      // Get all sewa for this user
      const sewaArray = await (db.orm.public.Sewa.where({ userId }) as any).all();
      const sewas = Array.isArray(sewaArray) ? sewaArray : [sewaArray];

      // Get all tagihan for these sewa
      const allTagihan: Tagihan[] = [];
      for (const sewa of sewas) {
        const tagihanArray = await (db.orm.public.Tagihan.where({ sewaId: sewa.id }) as any).all();
        const tagihan = Array.isArray(tagihanArray) ? tagihanArray : [tagihanArray];
        const kamarArray = await (db.orm.public.Kamar.where({ id: sewa.kamarId }) as any).all();
        const kamar = Array.isArray(kamarArray) ? kamarArray[0] : kamarArray;
        const validTagihan = tagihan.filter((item) => item);

        allTagihan.push(...validTagihan.map((item) => ({
          ...item,
          kamarNomor: kamar?.nomor || undefined,
        })));
      }

      const uniqueByMonth = new Map<string, Tagihan>();
      for (const item of allTagihan) {
        const due = new Date(item.jatuhTempo);
        const monthKey = `${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, '0')}-${item.jumlah}`;
        const existing = uniqueByMonth.get(monthKey);
        if (!existing) {
          uniqueByMonth.set(monthKey, item);
          continue;
        }

        if (item.status === 'LUNAS' && existing.status !== 'LUNAS') {
          uniqueByMonth.set(monthKey, item);
        }
      }

      return Array.from(uniqueByMonth.values()).sort((a, b) =>
        new Date(a.jatuhTempo).getTime() - new Date(b.jatuhTempo).getTime()
      );
    } catch (error) {
      throw new AppError(500, 'Gagal mengambil data tagihan');
    }
  }

  // CREATE tagihan
  async createTagihan(data: {
    sewaId: number;
    jenis: string;
    jumlah: number;
    jatuhTempo: Date;
  }): Promise<Tagihan> {
    try {
      // Cek sewa ada
      const sewaArray = await (db.orm.public.Sewa.where({ id: data.sewaId }) as any).all();
      if (!sewaArray || (Array.isArray(sewaArray) ? sewaArray.length === 0 : !sewaArray)) {
        throw new AppError(404, 'Sewa tidak ditemukan');
      }

      const tagihan = await db.orm.public.Tagihan.create({
        sewaId: data.sewaId,
        jenis: data.jenis,
        jumlah: data.jumlah,
        jatuhTempo: data.jatuhTempo,
        status: 'BELUM_LUNAS',
      });

      return tagihan;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal membuat tagihan');
    }
  }

  // UPDATE tagihan status
  async updateTagihanStatus(id: number, status: 'BELUM_LUNAS' | 'LUNAS'): Promise<Tagihan> {
    try {
      const tagihanArray = await (db.orm.public.Tagihan.where({ id }) as any).all();
      const tagihan = Array.isArray(tagihanArray) ? tagihanArray[0] : tagihanArray;

      if (!tagihan) {
        throw new AppError(404, 'Tagihan tidak ditemukan');
      }

      await db.orm.public.Tagihan.where({ id }).update({ status });

      // Return updated
      const updatedArray = await (db.orm.public.Tagihan.where({ id }) as any).all();
      return Array.isArray(updatedArray) ? updatedArray[0] : updatedArray;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal mengupdate tagihan');
    }
  }
}

export const tagihanService = new TagihanService();
