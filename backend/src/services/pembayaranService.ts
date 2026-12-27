import { db } from '../prisma/db.js';
import { Pembayaran, Tagihan } from '../types/index.js';
import { AppError } from '../middlewares/errorHandler.js';
import { tagihanService } from './tagihanService.js';

export class PembayaranService {
  private addMonth(date: Date): Date {
    const source = new Date(date);
    const year = source.getFullYear();
    const month = source.getMonth() + 1;
    const day = source.getDate();
    const lastDay = new Date(year, month + 1, 0).getDate();
    return new Date(year, month, Math.min(day, lastDay), source.getHours(), source.getMinutes(), source.getSeconds(), source.getMilliseconds());
  }

  private async extendLeaseAfterPayment(tagihanId: number, jumlahPembayaran: number): Promise<void> {
    const tagihanResult = await (db.orm.public.Tagihan.where({ id: tagihanId }) as any).all();
    const tagihan: Tagihan | null = Array.isArray(tagihanResult) ? tagihanResult[0] : tagihanResult;
    if (!tagihan) throw new AppError(404, 'Tagihan tidak ditemukan');

    const sewaResult = await (db.orm.public.Sewa.where({ id: tagihan.sewaId }) as any).all();
    const sewa = Array.isArray(sewaResult) ? sewaResult[0] : sewaResult;
    if (!sewa) throw new AppError(404, 'Sewa tidak ditemukan');

    const kamarResult = await (db.orm.public.Kamar.where({ id: sewa.kamarId }) as any).all();
    const kamar = Array.isArray(kamarResult) ? kamarResult[0] : kamarResult;
    if (!kamar) throw new AppError(404, 'Kamar tidak ditemukan');

    const currentDue = new Date(tagihan.jatuhTempo);
    const paidMonths = Math.max(
      1,
      Math.floor(jumlahPembayaran / kamar.harga)
    );

    let newTanggalSelesai = new Date(sewa.tanggalSelesai);
    for (let month = 0; month < paidMonths; month++) {
      newTanggalSelesai = this.addMonth(newTanggalSelesai);
    }
    await db.orm.public.Sewa.where({ id: sewa.id }).update({
      tanggalSelesai: newTanggalSelesai,
      status: 'AKTIF',
    });

    const existingTagihanResult = await (
      db.orm.public.Tagihan.where({ sewaId: sewa.id }) as any
    ).all();
    const existingTagihans = Array.isArray(existingTagihanResult)
      ? existingTagihanResult
      : existingTagihanResult ? [existingTagihanResult] : [];

    let nextDue = new Date(currentDue);
    for (let month = 0; month < paidMonths; month++) {
      nextDue = this.addMonth(nextDue);
    }

    const unpaidTagihans = existingTagihans
      .filter((item: Tagihan) => item.status === 'BELUM_LUNAS')
      .sort((a: Tagihan, b: Tagihan) =>
        new Date(a.jatuhTempo).getTime() - new Date(b.jatuhTempo).getTime()
      );
    const nextTagihan = unpaidTagihans[0] || null;

    if (nextTagihan) {
      await db.orm.public.Tagihan.where({ id: nextTagihan.id }).update({
        jenis: 'SEWA_KAMAR',
        jumlah: kamar.harga * paidMonths,
        jatuhTempo: nextDue,
        status: 'BELUM_LUNAS',
      });

      for (const item of existingTagihans as Tagihan[]) {
        if (item.status === 'BELUM_LUNAS' && item.id !== nextTagihan.id) {
          await db.orm.public.Tagihan.where({ id: item.id }).delete();
        }
      }
    } else {
      await tagihanService.createTagihan({
        sewaId: sewa.id,
        jenis: 'SEWA_KAMAR',
        jumlah: kamar.harga * paidMonths,
        jatuhTempo: nextDue,
      });
    }
  }
  // GET all pembayaran
  async getAllPembayaran(): Promise<Pembayaran[]> {
    try {
      const pembayaran = await db.orm.public.Pembayaran.all();
      const enriched = [];

      for (const item of pembayaran) {
        let namaPenyewa = "-";
        let kamarNomor = "-";

        const tagihanResult = await (
          db.orm.public.Tagihan.where({ id: item.tagihanId }) as any
        ).all();
        const tagihan = Array.isArray(tagihanResult) ? tagihanResult[0] : tagihanResult;

        if (tagihan?.sewaId) {
          const sewaResult = await (
            db.orm.public.Sewa.where({ id: tagihan.sewaId }) as any
          ).all();
          const sewa = Array.isArray(sewaResult) ? sewaResult[0] : sewaResult;

          if (sewa?.userId) {
            const userResult = await (
              db.orm.public.User.where({ id: sewa.userId }) as any
            ).all();
            const user = Array.isArray(userResult) ? userResult[0] : userResult;
            namaPenyewa = user?.nama || "-";

            if (sewa.kamarId) {
              const kamarResult = await (
                db.orm.public.Kamar.where({ id: sewa.kamarId }) as any
              ).all();
              const kamar = Array.isArray(kamarResult) ? kamarResult[0] : kamarResult;
              kamarNomor = kamar?.nomor ? `Kamar ${kamar.nomor}` : "-";
            }
          }
        }

        enriched.push({ ...item, namaPenyewa, kamarNomor });
      }

      return enriched as Pembayaran[];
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

      const existingResult = await (
        db.orm.public.Pembayaran.where({ tagihanId: data.tagihanId }) as any
      ).all();
      const existingPayments = Array.isArray(existingResult)
        ? existingResult
        : existingResult ? [existingResult] : [];

      const rejectedPayment = existingPayments.find(
        (payment: Pembayaran) => payment.status === 'GAGAL'
      );

      if (rejectedPayment) {
        await db.orm.public.Pembayaran.where({ id: rejectedPayment.id }).update({
          jumlah: data.jumlah,
          metode: data.metode,
          status: 'PENDING',
          tanggalBayar: null,
          buktiTransfer: null,
          catatanAdmin: null,
          approvedBy: null,
          approvedAt: null,
          updatedAt: new Date(),
        });

        const retriedResult = await (
          db.orm.public.Pembayaran.where({ id: rejectedPayment.id }) as any
        ).all();
        return Array.isArray(retriedResult) ? retriedResult[0] : retriedResult;
      }

      const activePayment = existingPayments.find(
        (payment: Pembayaran) =>
          payment.status === 'PENDING' ||
          payment.status === 'MENUNGGU_VERIFIKASI'
      );
      if (activePayment) {
        return activePayment;
      }

      // Create pembayaran dengan status PENDING
      const pembayaran = await db.orm.public.Pembayaran.create({
        tagihanId: data.tagihanId,
        jumlah: data.jumlah,
        metode: data.metode,
        status: 'PENDING',
        // Wajib diisi jika kolom updatedAt tidak punya default
        updatedAt: new Date(),
      });

      return pembayaran;
    } catch (error) {
      if (error instanceof AppError) throw error;
      console.error('Gagal membuat pembayaran:', error);
      throw new AppError(500, 'Gagal membuat pembayaran');
    }
  }

  // UPDATE status pembayaran (dipakai create, admin, dan webhook Midtrans)
  async updatePembayaranStatus(id: number, status: string): Promise<Pembayaran> {
    try {
      const pembayaran = (await this.getPembayaranById(id))!;

      // Pembayaran yang sudah sukses tidak boleh berubah lagi
      if (pembayaran.status === 'SUKSES') return pembayaran;

      await db.orm.public.Pembayaran.where({ id }).update({
        status: status as 'PENDING' | 'MENUNGGU_VERIFIKASI' | 'SUKSES' | 'GAGAL',
        updatedAt: new Date(),
        ...(status === 'SUKSES' ? { tanggalBayar: new Date() } : {}),
      });

      if (status === 'SUKSES') {
        await db.orm.public.Tagihan.where({ id: pembayaran.tagihanId }).update({
          status: 'LUNAS',
        });

        await this.extendLeaseAfterPayment(pembayaran.tagihanId, pembayaran.jumlah);
      }

      return (await this.getPembayaranById(id))!;
    } catch (error) {
      if (error instanceof AppError) throw error;
      console.error('Gagal update status pembayaran:', error);
      throw new AppError(500, 'Gagal mengupdate status pembayaran');
    }
  }

  // GET pembayaran pending verification (dengan bukti transfer)
  async getPembayaranPendingVerifikasi(): Promise<Pembayaran[]> {
    try {
      const pembayaran = await db.orm.public.Pembayaran.all();
      const allPembayaran = Array.isArray(pembayaran) ? pembayaran : [pembayaran];
      // Filter: status MENUNGGU_VERIFIKASI (ada bukti transfer, menunggu admin review)
      return allPembayaran.filter((p) => p.status === 'MENUNGGU_VERIFIKASI' || (p.status === 'PENDING' && p.buktiTransfer));
    } catch (error) {
      throw new AppError(500, 'Gagal mengambil data pembayaran pending');
    }
  }

  // GET pembayaran yang sudah verified (SUKSES)
  async getPembayaranVerified(): Promise<Pembayaran[]> {
    try {
      const pembayaran = await db.orm.public.Pembayaran.all();
      const allPembayaran = Array.isArray(pembayaran) ? pembayaran : [pembayaran];
      return allPembayaran.filter((p) => p.status === 'SUKSES');
    } catch (error) {
      throw new AppError(500, 'Gagal mengambil data pembayaran terverifikasi');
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

      // Update dengan bukti transfer dan ubah status menjadi MENUNGGU_VERIFIKASI
      await db.orm.public.Pembayaran.where({ id }).update({
        buktiTransfer,
        status: 'MENUNGGU_VERIFIKASI',
        updatedAt: new Date(),
      });

      const updatedArray = await (db.orm.public.Pembayaran.where({ id }) as any).all();
      return Array.isArray(updatedArray) ? updatedArray[0] : updatedArray;
    } catch (error) {
      if (error instanceof AppError) throw error;
      console.error('Gagal mengupdate bukti transfer:', error);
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

      if (pembayaran.status === 'SUKSES') {
        return pembayaran;
      }

      // Update status to SUKSES with admin approval
      await db.orm.public.Pembayaran.where({ id }).update({
        status: 'SUKSES',
        tanggalBayar: new Date(),
        approvedBy: adminId,
        approvedAt: new Date(),
        catatanAdmin,
        updatedAt: new Date(),
      });

      // Update tagihan to LUNAS
      await db.orm.public.Tagihan.where({ id: pembayaran.tagihanId }).update({
        status: 'LUNAS',
      });

      await this.extendLeaseAfterPayment(pembayaran.tagihanId, pembayaran.jumlah);

      const updatedArray = await (db.orm.public.Pembayaran.where({ id }) as any).all();
      return Array.isArray(updatedArray) ? updatedArray[0] : updatedArray;
    } catch (error) {
      if (error instanceof AppError) throw error;
      console.error('Gagal approve pembayaran:', error);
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
        updatedAt: new Date(),
      });

      await db.orm.public.Tagihan.where({ id: pembayaran.tagihanId }).update({
        status: 'BELUM_LUNAS',
      });

      const updatedArray = await (db.orm.public.Pembayaran.where({ id }) as any).all();
      return Array.isArray(updatedArray) ? updatedArray[0] : updatedArray;
    } catch (error) {
      if (error instanceof AppError) throw error;
      console.error('Gagal reject pembayaran:', error);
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