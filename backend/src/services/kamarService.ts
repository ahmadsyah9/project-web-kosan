import { db } from '../prisma/db.js';
import { Kamar } from '../types/index.js';
import { AppError } from '../middlewares/errorHandler.js';

export class KamarService {
  // GET semua kamar
  async getAllKamar(): Promise<Kamar[]> {
    try {
      const kamar = await db.orm.public.Kamar.all();
      return kamar.sort((a, b) =>
        String(a.nomor).localeCompare(String(b.nomor), 'id', {
          numeric: true,
          sensitivity: 'base',
        })
      );
    } catch (error) {
      throw new AppError(500, 'Gagal mengambil data kamar');
    }
  }

  // GET kamar by ID
  async getKamarById(id: number): Promise<Kamar | null> {
    try {
      const result = await (db.orm.public.Kamar.where({ id }) as any).all();
      const kamar = Array.isArray(result) ? result[0] : result;

      if (!kamar) {
        throw new AppError(404, 'Kamar tidak ditemukan');
      }
      return kamar;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal mengambil data kamar');
    }
  }

  // CREATE kamar
    async createKamar(data: {
    nomor: string;
    harga: number;
    fasilitas?: string;
    status?: 'KOSONG' |'TERISI';
  }): Promise<Kamar> {
    try {
      // Cek apakah nomor sudah ada - perlu execute query dengan all()
      const existingKamar = await (db.orm.public.Kamar.where({
        nomor: data.nomor,
      }) as any).all();
      
      if (existingKamar && existingKamar.length > 0) {
        throw new AppError(400, 'Nomor kamar sudah terdaftar');
      }

      const kamar = await db.orm.public.Kamar.create({
        nomor: data.nomor,
        harga: data.harga,
        fasilitas: data.fasilitas?.trim() || null,
        status: data.status || 'KOSONG',
      });

      return kamar;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal membuat kamar');
    }
  }

  // UPDATE kamar
  async updateKamar(
    id: number,
    data: {
      nomor?: string;
      harga?: number;
      fasilitas?: string;
      status?: 'KOSONG' | 'TERISI';
    }
  ): Promise<Kamar> {
    try {
      // Cek kamar ada atau tidak
      const result = await (db.orm.public.Kamar.where({ id }) as any).all();
      const kamar = Array.isArray(result) ? result[0] : result;

      if (!kamar) {
        throw new AppError(404, 'Kamar tidak ditemukan');
      }

      // Cek nomor baru kalau diubah
                if (data.nomor && data.nomor !== kamar.nomor) {
        const existing = await (db.orm.public.Kamar.where({
          nomor: data.nomor,
        }) as any).all();

        if (existing && (Array.isArray(existing) ? existing.length > 0 : existing)) {
          throw new AppError(400, 'Nomor kamar sudah terdaftar');
        }
      }

      const updateData = {
        ...data,
        ...(data.fasilitas !== undefined
          ? { fasilitas: data.fasilitas.trim() || null }
          : {}),
      };
      await db.orm.public.Kamar.where({ id }).update(updateData);
      
      // Ambil data terbaru setelah update
      const updatedResult = await (db.orm.public.Kamar.where({ id }) as any).all();
      const updated = Array.isArray(updatedResult) ? updatedResult[0] : updatedResult;
      
      return updated as Kamar;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal mengupdate kamar');
    }
  }
    // DELETE kamar
  async deleteKamar(id: number): Promise<void> {
    try {
      const result = await (db.orm.public.Kamar.where({ id }) as any).all();
      const kamarArray = Array.isArray(result) ? result : [result];
      const kamar = kamarArray[0];

      if (!kamar) {
        throw new AppError(404, 'Kamar tidak ditemukan');
      }

      await db.orm.public.Kamar.where({ id }).delete();
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal menghapus kamar');
    }
  }

  // RESET all kamar status to KOSONG (utility method)
  async resetAllKamarStatus(): Promise<number> {
    try {
      const kamarList = await db.orm.public.Kamar.all();

      let count = 0;
      for (const kamar of kamarList) {
        await db.orm.public.Kamar.where({ id: kamar.id }).update({
          status: 'KOSONG',
        });
        count++;
      }

      return count;
    } catch (error) {
      throw new AppError(500, 'Gagal reset status kamar');
    }
  }
}

export const kamarService = new KamarService();