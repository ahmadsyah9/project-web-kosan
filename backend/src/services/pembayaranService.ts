import { db } from '../prisma/db.js';
import { Pembayaran, Tagihan } from '../types/index.js';
import { AppError } from '../middlewares/errorHandler.js';

export class PembayaranService {
  // GET all pembayaran
  async getAllPembayaran(): Promise<Pembayaran[]> {
    try {
      const pembayaran = await db.orm.public.Pembayaran.all();
      return pembayaran;
    } catch (error) {
      throw new AppError(500, 'Gagal mengambil data pembayaran');
    }
  }

  // GET pembayaran by ID
  async getPembayaranById(id: number): Promise<Pembayaran | null> {
    try {
      const pembayaranArray = await (db.orm.public.Pembayaran.where({ id }) as any).all();
      const pembayaran: Pembayaran | null = Array.isArray(pembayaranArray) ? pembayaranArray[0] : pembayaranArray;

      if (!pembayaran) {
        throw new AppError(404, 'Pembayaran tidak ditemukan');
      }
      return pembayaran;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal mengambil data pembayaran');
    }
  }

  // GET pembayaran by tagihan ID
  async getPembayaranByTagihanId(tagihanId: number): Promise<Pembayaran[]> {
    try {
      const pembayaran = await (db.orm.public.Pembayaran.where({ tagihanId }) as any).all();
      return Array.isArray(pembayaran) ? pembayaran : [pembayaran];
    } catch (error) {
      throw new AppError(500, 'Gagal mengambil data pembayaran');
    }
  }

  // CREATE pembayaran (user membayar tagihan)
  async createPembayaran(data: {
    tagihanId: number;
    jumlah: number;
    metode: 'TRANSFER_BANK' | 'E_WALLET' | 'QRIS' | 'TUNAI';
  }): Promise<Pembayaran> {
    try {
      // Cek tagihan ada dan belum lunas
      const tagihanArray = await (db.orm.public.Tagihan.where({ id: data.tagihanId }) as any).all();
      const tagihan: Tagihan | null = Array.isArray(tagihanArray) ? tagihanArray[0] : tagihanArray;

      if (!tagihan) {
        throw new AppError(404, 'Tagihan tidak ditemukan');
      }

      if (tagihan.status === 'LUNAS') {
        throw new AppError(400, 'Tagihan sudah lunas');
      }

      if (data.jumlah < tagihan.jumlah) {
        throw new AppError(400, `Jumlah pembayaran minimal harus Rp ${tagihan.jumlah.toLocaleString('id-ID')}`);
      }

      // Create pembayaran dengan status PENDING
      const pembayaran = await db.orm.public.Pembayaran.create({
        tagihanId: data.tagihanId,
        jumlah: data.jumlah,
        metode: data.metode,
        status: 'PENDING',
      });

      return pembayaran;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal membuat pembayaran');
    }
  }

  // UPDATE pembayaran dengan bukti transfer (user upload)
  async updatePembayaranWithProof(
    id: number,
    buktiTransfer: string
  ): Promise<Pembayaran> {
    try {
      const pembayaranArray = await (db.orm.public.Pembayaran.where({ id }) as any).all();
      const pembayaran: Pembayaran | null = Array.isArray(pembayaranArray) ? pembayaranArray[0] : pembayaranArray;

      if (!pembayaran) {
        throw new AppError(404, 'Pembayaran tidak ditemukan');
      }

      // Update dengan bukti transfer
      await db.orm.public.Pembayaran.where({ id }).update({
        buktiTransfer,
      });

      const updatedArray = await (db.orm.public.Pembayaran.where({ id }) as any).all();
      return Array.isArray(updatedArray) ? updatedArray[0] : updatedArray;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal mengupdate bukti transfer');
    }
  }

  // ADMIN: Approve pembayaran (validate & set to SUKSES)
  async approvePembayaran(
    id: number,
    adminId: number,
    catatanAdmin?: string
  ): Promise<Pembayaran> {
    try {
      const pembayaranArray = await (db.orm.public.Pembayaran.where({ id }) as any).all();
      const pembayaran: Pembayaran | null = Array.isArray(pembayaranArray) ? pembayaranArray[0] : pembayaranArray;

      if (!pembayaran) {
        throw new AppError(404, 'Pembayaran tidak ditemukan');
      }

      // Update status to SUKSES with admin approval
      await db.orm.public.Pembayaran.where({ id }).update({
        status: 'SUKSES',
        tanggalBayar: new Date(),
        approvedBy: adminId,
        approvedAt: new Date(),
        catatanAdmin,
      });

      // Update tagihan to LUNAS
      await db.orm.public.Tagihan.where({ id: pembayaran.tagihanId }).update({
        status: 'LUNAS',
      });

      const updatedArray = await (db.orm.public.Pembayaran.where({ id }) as any).all();
      return Array.isArray(updatedArray) ? updatedArray[0] : updatedArray;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal approve pembayaran');
    }
  }

  // ADMIN: Reject pembayaran
  async rejectPembayaran(
    id: number,
    adminId: number,
    catatanAdmin: string
  ): Promise<Pembayaran> {
    try {
      const pembayaranArray = await (db.orm.public.Pembayaran.where({ id }) as any).all();
      const pembayaran: Pembayaran | null = Array.isArray(pembayaranArray) ? pembayaranArray[0] : pembayaranArray;

      if (!pembayaran) {
        throw new AppError(404, 'Pembayaran tidak ditemukan');
      }

      // Update status to GAGAL with reason
      await db.orm.public.Pembayaran.where({ id }).update({
        status: 'GAGAL',
        approvedBy: adminId,
        approvedAt: new Date(),
        catatanAdmin,
      });

      const updatedArray = await (db.orm.public.Pembayaran.where({ id }) as any).all();
      return Array.isArray(updatedArray) ? updatedArray[0] : updatedArray;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Gagal reject pembayaran');
    }
  }

  // GET pembayaran by user (untuk riwayat)
  async getPembayaranByUserId(userId: number): Promise<Pembayaran[]> {
    try {
      // Get all sewa for this user
      const sewaArray = await (db.orm.public.Sewa.where({ userId }) as any).all();
      const sewas = Array.isArray(sewaArray) ? sewaArray : [sewaArray];

      // Get all tagihan for these sewa
      const allTagihan: Tagihan[] = [];
      for (const sewa of sewas) {
        const tagihanArray = await (db.orm.public.Tagihan.where({ sewaId: sewa.id }) as any).all();
        const tagihan = Array.isArray(tagihanArray) ? tagihanArray : [tagihanArray];
        allTagihan.push(...tagihan);
      }

      // Get all pembayaran for these tagihan
      const allPembayaran: Pembayaran[] = [];
      for (const tagihan of allTagihan) {
        const pembayaranArray = await (db.orm.public.Pembayaran.where({ tagihanId: tagihan.id }) as any).all();
        const pembayaran = Array.isArray(pembayaranArray) ? pembayaranArray : [pembayaranArray];
        allPembayaran.push(...pembayaran);
      }

      return allPembayaran;
    } catch (error) {
      throw new AppError(500, 'Gagal mengambil data pembayaran user');
    }
  }
}

export const pembayaranService = new PembayaranService();
