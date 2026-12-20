import { db } from '../prisma/db.js';
import { Sewa } from '../types/index.js';
import { AppError } from '../middlewares/errorHandler.js';

export class SewaService {
  // GET semua sewa
  async getAllSewa(): Promise<Sewa[]> {
    try {
      const sewa = await db.orm.public.Sewa.all();
      return sewa;
    } catch (error) {
      throw new AppError(500, 'Gagal mengambil data sewa');
    }
  }

  // GET sewa by ID
  async getSewaById(id: number): Promise<Sewa | null> {
    try {
      const sewaArray = await (db.orm.public.Sewa.where({ id }) as any).all();
      const sewa: Sewa | null = Array.isArray(sewaArray) ? sewaArray[0] : sewaArray;
      
      if (!sewa) {
        throw new AppError(404, 'Sewa tidak ditemukan');
      }
      return sewa;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal mengambil data sewa');
    }
  }

  // GET sewa by user ID
  async getSewaByUserId(userId: number): Promise<Sewa[]> {
    try {
      const sewa = await (db.orm.public.Sewa.where({ userId }) as any).all();
      return Array.isArray(sewa) ? sewa : [sewa];
    } catch (error) {
      throw new AppError(500, 'Gagal mengambil data sewa');
    }
  }

  // CREATE sewa
  async createSewa(data: {
    userId: number;
    kamarId: number;
    tanggalMulai: string;
    tanggalSelesai: string;
  }): Promise<Sewa> {
    try {
      // Cek kamar ada
      const kamarArray = await (db.orm.public.Kamar.where({ id: data.kamarId }) as any).all();
      if (!kamarArray || (Array.isArray(kamarArray) ? kamarArray.length === 0 : !kamarArray)) {
        throw new AppError(404, 'Kamar tidak ditemukan');
      }

      // Cek kamar tidak terisi
      const kamar = Array.isArray(kamarArray) ? kamarArray[0] : kamarArray;
      if (kamar.status === 'TERISI') {
        throw new AppError(400, 'Kamar sudah terisi');
      }

      const sewa = await db.orm.public.Sewa.create({
        userId: data.userId,
        kamarId: data.kamarId,
        tanggalMulai: new Date(data.tanggalMulai),
        tanggalSelesai: new Date(data.tanggalSelesai),
        status: 'AKTIF',
      });

      // Update kamar status jadi TERISI
      await db.orm.public.Kamar.where({ id: data.kamarId }).update({
        status: 'TERISI',
      });

      return sewa;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal membuat sewa');
    }
  }

  // UPDATE sewa
  async updateSewa(
    id: number,
    data: {
      tanggalMulai?: string;
      tanggalSelesai?: string;
      status?: 'AKTIF' | 'SELESAI';
    }
  ): Promise<Sewa> {
    try {
      const sewaArray = await (db.orm.public.Sewa.where({ id }) as any).all();
      const sewa = Array.isArray(sewaArray) ? sewaArray[0] : sewaArray;

      if (!sewa) {
        throw new AppError(404, 'Sewa tidak ditemukan');
      }

      const updateData: any = {};
      if (data.tanggalMulai) updateData.tanggalMulai = new Date(data.tanggalMulai);
      if (data.tanggalSelesai) updateData.tanggalSelesai = new Date(data.tanggalSelesai);
      if (data.status) updateData.status = data.status;

      await db.orm.public.Sewa.where({ id }).update(updateData);
      
      // Ambil data terbaru setelah update
      const updatedResult = await (db.orm.public.Sewa.where({ id }) as any).all();
      const sewaUpdated = Array.isArray(updatedResult) ? updatedResult[0] : updatedResult;
      
      return sewaUpdated as Sewa;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal mengupdate sewa');
    }
  }

  // DELETE sewa
  async deleteSewa(id: number): Promise<void> {
    try {
      const sewaArray = await (db.orm.public.Sewa.where({ id }) as any).all();
      const sewa: Sewa | null = Array.isArray(sewaArray) ? sewaArray[0] : sewaArray;

      if (!sewa) {
        throw new AppError(404, 'Sewa tidak ditemukan');
      }

      await db.orm.public.Sewa.where({ id }).delete();
      
      // Update kamar status jadi KOSONG
      await db.orm.public.Kamar.where({ id: sewa.kamarId }).update({
        status: 'KOSONG',
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal menghapus sewa');
    }
  }

  // CREATE BOOKING (user + sewa in one request)
  async createBooking(data: {
    nama: string;
    email: string;
    password: string;
    noHp: string;
    noKtp?: string | null;
    kamarId: number;
    tanggalMulai: string;
    tanggalSelesai: string;
  }): Promise<{ user: any; sewa: Sewa }> {
    try {
      // Import userService
      const { userService } = await import('./userService.js');
      
      // 1. Cek kamar ada & kosong
      const kamarArray = await (db.orm.public.Kamar.where({ id: data.kamarId }) as any).all();
      if (!kamarArray || (Array.isArray(kamarArray) ? kamarArray.length === 0 : !kamarArray)) {
        throw new AppError(404, 'Kamar tidak ditemukan');
      }

      const kamar = Array.isArray(kamarArray) ? kamarArray[0] : kamarArray;
      if (kamar.status === 'TERISI') {
        throw new AppError(400, 'Kamar sudah terisi');
      }

      // 2. Create user baru
      const user = await userService.register({
        nama: data.nama,
        email: data.email,
        password: data.password,
        noHp: data.noHp,
        alamat: data.noKtp || undefined,
      });

      // 3. Create sewa record
      const sewa = await db.orm.public.Sewa.create({
        userId: user.id,
        kamarId: data.kamarId,
        tanggalMulai: new Date(data.tanggalMulai),
        tanggalSelesai: new Date(data.tanggalSelesai),
        status: 'AKTIF',
      });

      // 4. Update kamar status jadi TERISI
      await db.orm.public.Kamar.where({ id: data.kamarId }).update({
        status: 'TERISI',
      });

      return {
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          role: user.role,
        },
        sewa,
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal membuat booking');
    }
  }
}

export const sewaService = new SewaService();