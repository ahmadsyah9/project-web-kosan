import { Router, Request, Response } from 'express';
import { db } from '../../prisma/db.js';
import { authMiddleware, adminOnly } from '../../middlewares/authMiddleware.js';

const router = Router();

const asArray = (value: unknown): any[] => Array.isArray(value) ? value : [];

const findRows = async (model: any, where: object): Promise<any[]> => {
  const result = await (model.where(where) as any).all();
  return Array.isArray(result) ? result : result ? [result] : [];
};

router.get('/', authMiddleware, adminOnly, async (_req: Request, res: Response) => {
  try {
    const [users, rooms, leases, bills, payments, bookings] = await Promise.all([
      db.orm.public.User.all(),
      db.orm.public.Kamar.all(),
      db.orm.public.Sewa.all(),
      db.orm.public.Tagihan.all(),
      db.orm.public.Pembayaran.all(),
      db.orm.public.Booking.all(),
    ]);

    const backup = {
      application: 'Kosan H. Dadang',
      exportedAt: new Date().toISOString(),
      data: {
        users,
        rooms,
        leases,
        bills,
        payments,
        bookings,
      },
    };

    const date = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'application/json');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="backup-kosan-${date}.json"`
    );
    res.send(JSON.stringify(backup, null, 2));
  } catch (error) {
    console.error('Gagal membuat backup:', error);
    res.status(500).json({
      status: 'error',
      message: 'Gagal membuat backup data',
    });
  }
});

router.post('/restore', authMiddleware, adminOnly, async (req: Request, res: Response) => {
  try {
    const backup = req.body;
    if (!backup?.data || typeof backup.data !== 'object') {
      return res.status(400).json({
        status: 'error',
        message: 'Format file backup tidak valid',
      });
    }

    const data = backup.data;
    let usersAdded = 0;
    let roomsAdded = 0;
    let bookingsAdded = 0;
    let leasesAdded = 0;
    let billsAdded = 0;
    let paymentsAdded = 0;

    const userMap = new Map<number, number>();
    for (const oldUser of asArray(data.users)) {
      if (!oldUser?.email) continue;
      const existing = await findRows(db.orm.public.User, { email: oldUser.email });
      if (existing.length > 0) {
        userMap.set(Number(oldUser.id), Number(existing[0].id));
        continue;
      }
      if (!oldUser.password) continue;
      const created = await db.orm.public.User.create({
        nama: oldUser.nama || 'Penyewa',
        email: oldUser.email,
        password: oldUser.password,
        noHp: oldUser.noHp || null,
        noKtp: oldUser.noKtp || null,
        alamat: oldUser.alamat || null,
        pekerjaan: oldUser.pekerjaan || null,
        role: oldUser.role === 'ADMIN' ? 'ADMIN' : 'PENYEWA',
        status: oldUser.status || 'PENDING_DATA',
      });
      userMap.set(Number(oldUser.id), Number(created.id));
      usersAdded++;
    }

    const roomMap = new Map<number, number>();
    for (const oldRoom of asArray(data.rooms)) {
      if (!oldRoom?.nomor) continue;
      const existing = await findRows(db.orm.public.Kamar, { nomor: String(oldRoom.nomor) });
      if (existing.length > 0) {
        roomMap.set(Number(oldRoom.id), Number(existing[0].id));
        continue;
      }
      const created = await db.orm.public.Kamar.create({
        nomor: String(oldRoom.nomor),
        harga: Number(oldRoom.harga) || 0,
        fasilitas: oldRoom.fasilitas || null,
        status: 'KOSONG',
      });
      roomMap.set(Number(oldRoom.id), Number(created.id));
      roomsAdded++;
    }

    const leaseMap = new Map<number, number>();
    for (const oldLease of asArray(data.leases)) {
      const userId = userMap.get(Number(oldLease.userId));
      const kamarId = roomMap.get(Number(oldLease.kamarId));
      if (!userId || !kamarId) continue;

      const existingLeases = await findRows(db.orm.public.Sewa, {
        userId,
        kamarId,
      });
      const duplicate = existingLeases.find((lease) =>
        (() => {
          const existingStart = new Date(lease.tanggalMulai);
          const oldStart = new Date(oldLease.tanggalMulai);
          const existingEnd = new Date(lease.tanggalSelesai);
          const oldEnd = new Date(oldLease.tanggalSelesai);
          return (
            existingStart.getFullYear() === oldStart.getFullYear() &&
            existingStart.getMonth() === oldStart.getMonth() &&
            existingStart.getDate() === oldStart.getDate() &&
            existingEnd.getFullYear() === oldEnd.getFullYear() &&
            existingEnd.getMonth() === oldEnd.getMonth() &&
            existingEnd.getDate() === oldEnd.getDate()
          );
        })()
      );
      if (duplicate) {
        leaseMap.set(Number(oldLease.id), Number(duplicate.id));
        continue;
      }

      const created = await db.orm.public.Sewa.create({
        userId,
        kamarId,
        tanggalMulai: new Date(oldLease.tanggalMulai),
        tanggalSelesai: new Date(oldLease.tanggalSelesai),
        status: oldLease.status === 'SELESAI' ? 'SELESAI' : 'AKTIF',
      });
      if (created.status === 'AKTIF') {
        await db.orm.public.Kamar.where({ id: kamarId }).update({ status: 'TERISI' });
      }
      leaseMap.set(Number(oldLease.id), Number(created.id));
      leasesAdded++;
    }

    const billMap = new Map<number, number>();
    for (const oldBill of asArray(data.bills)) {
      const sewaId = leaseMap.get(Number(oldBill.sewaId));
      if (!sewaId) continue;

      const existingBills = await findRows(db.orm.public.Tagihan, { sewaId });
      const duplicate = existingBills.find((bill) =>
        bill.jenis === oldBill.jenis &&
        Number(bill.jumlah) === Number(oldBill.jumlah) &&
        String(new Date(bill.jatuhTempo).toISOString()) ===
          String(new Date(oldBill.jatuhTempo).toISOString())
      );
      if (duplicate) {
        billMap.set(Number(oldBill.id), Number(duplicate.id));
        continue;
      }

      const created = await db.orm.public.Tagihan.create({
        sewaId,
        jenis: oldBill.jenis || 'SEWA_KAMAR',
        jumlah: Number(oldBill.jumlah) || 0,
        jatuhTempo: new Date(oldBill.jatuhTempo),
        status: oldBill.status === 'LUNAS' ? 'LUNAS' : 'BELUM_LUNAS',
      });
      billMap.set(Number(oldBill.id), Number(created.id));
      billsAdded++;
    }

    for (const oldPayment of asArray(data.payments)) {
      const tagihanId = billMap.get(Number(oldPayment.tagihanId));
      if (!tagihanId) continue;

      const existingPayments = await findRows(db.orm.public.Pembayaran, { tagihanId });
      const duplicate = existingPayments.find((payment) =>
        Number(payment.jumlah) === Number(oldPayment.jumlah) &&
        payment.metode === oldPayment.metode &&
        payment.status === oldPayment.status
      );
      if (duplicate) continue;

      await db.orm.public.Pembayaran.create({
        tagihanId,
        jumlah: Number(oldPayment.jumlah) || 0,
        metode: oldPayment.metode || 'TRANSFER_BANK',
        status: oldPayment.status || 'PENDING',
        tanggalBayar: oldPayment.tanggalBayar ? new Date(oldPayment.tanggalBayar) : null,
        buktiTransfer: oldPayment.buktiTransfer || null,
        catatanAdmin: oldPayment.catatanAdmin || null,
        approvedBy: oldPayment.approvedBy ? Number(oldPayment.approvedBy) : null,
        approvedAt: oldPayment.approvedAt ? new Date(oldPayment.approvedAt) : null,
      });
      paymentsAdded++;
    }

    for (const oldBooking of asArray(data.bookings)) {
      const userId = userMap.get(Number(oldBooking.userId));
      const kamarId = roomMap.get(Number(oldBooking.kamarId));
      if (!userId || !kamarId) continue;

      const existingBookings = await findRows(db.orm.public.Booking, {
        userId,
        kamarId,
      });
      const duplicate = existingBookings.find((booking) =>
        booking.status === oldBooking.status &&
        String(new Date(booking.tanggalMasuk).toISOString()) ===
          String(new Date(oldBooking.tanggalMasuk).toISOString())
      );
      if (duplicate) continue;

      await db.orm.public.Booking.create({
        userId,
        kamarId,
        tanggalMasuk: new Date(oldBooking.tanggalMasuk),
        durasiButlan: Number(oldBooking.durasiButlan) || 1,
        status: oldBooking.status || 'PENDING_APPROVAL',
        buktiPembayaran: oldBooking.buktiPembayaran || null,
        catatan: oldBooking.catatan || null,
        approvedBy: oldBooking.approvedBy ? Number(oldBooking.approvedBy) : null,
        approvedAt: oldBooking.approvedAt ? new Date(oldBooking.approvedAt) : null,
      });
      bookingsAdded++;
    }

    return res.json({
      status: 'success',
      message: 'Data backup berhasil digabungkan',
      data: {
        usersAdded,
        roomsAdded,
        bookingsAdded,
        leasesAdded,
        billsAdded,
        paymentsAdded,
      },
    });
  } catch (error) {
    console.error('Gagal memulihkan backup:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memulihkan data backup',
    });
  }
});

export default router;
