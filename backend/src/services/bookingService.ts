import { db } from '../prisma/db.js';
import { Booking, User } from '../types/index.js';
import { AppError } from '../middlewares/errorHandler.js';
import { sewaService } from './sewaService.js';

export class BookingService {
  // CREATE booking - user pesan kamar
  async createBooking(data: {
    userId: number;
    kamarId: number;
    tanggalMasuk: Date;
    durasiButlan: number;
  }): Promise<Booking> {
    try {
      // Validasi user profile complete
      const userArray = await (db.orm.public.User.where({ id: data.userId }) as any).all();
      const user = userArray[0];

      if (!user) {
        throw new AppError(404, 'User tidak ditemukan');
      }

      if (user.status === 'PENDING_DATA') {
        throw new AppError(400, 'Lengkapi data diri terlebih dahulu');
      }

      // Cek kamar tersedia
      const kamarArray = await (db.orm.public.Kamar.where({ id: data.kamarId }) as any).all();
      const kamar = kamarArray[0];

      if (!kamar) {
        throw new AppError(404, 'Kamar tidak ditemukan');
      }

      if (kamar.status === 'TERISI') {
        throw new AppError(400, 'Kamar sudah dipesan');
      }

      // Cek user sudah punya booking APPROVED/ACTIVE
      const existingBookingsArray = await (db.orm.public.Booking.where({
        userId: data.userId,
        status: 'APPROVED',
      }) as any).all();

      if (existingBookingsArray.length > 0) {
        throw new AppError(
          400,
          'Anda sudah memiliki kamar aktif. Tidak bisa memesan lagi.'
        );
      }

      // Create booking dengan status PENDING_APPROVAL
      const booking = await db.orm.public.Booking.create({
        userId: data.userId,
        kamarId: data.kamarId,
        tanggalMasuk: data.tanggalMasuk,
        durasiButlan: data.durasiButlan,
        status: 'PENDING_APPROVAL',
      });

      return booking;
    } catch (error) {
      if (error instanceof AppError) throw error;
      console.error('Create booking error:', error);
      throw new AppError(500, 'Gagal membuat pesanan kamar');
    }
  }

  // GET bookings pending approval (untuk admin)
  async getPendingBookings(): Promise<Booking[]> {
    try {
      const bookings = await (db.orm.public.Booking.where({
        status: 'PENDING_APPROVAL',
      }) as any).all();

      return bookings;
    } catch (error) {
      throw new AppError(500, 'Gagal mengambil data pesanan');
    }
  }

  // GET bookings user (untuk user lihat pesanan mereka)
  async getUserBookings(userId: number): Promise<Booking[]> {
    try {
      const bookings = await (db.orm.public.Booking.where({
        userId,
      }) as any).all();

      return bookings;
    } catch (error) {
      console.error('[getUserBookings] Error:', error);
      throw new AppError(500, 'Gagal mengambil data pesanan user');
    }
  }

  // APPROVE booking - admin approve pesanan
  async approveBooking(bookingId: number, adminId: number): Promise<Booking> {
    try {
      const bookingArray = await (db.orm.public.Booking.where({
        id: bookingId,
      }) as any).all();

      const booking = bookingArray[0];

      if (!booking) {
        throw new AppError(404, 'Pesanan tidak ditemukan');
      }

      if (booking.status !== 'PENDING_APPROVAL') {
        throw new AppError(400, 'Pesanan sudah diproses');
      }

      // Update booking status
      await db.orm.public.Booking.where({ id: bookingId }).update({
        status: 'APPROVED',
        approvedBy: adminId,
        approvedAt: new Date(),
      });

      // Update user status to ACTIVE_TENANT
      await db.orm.public.User.where({ id: booking.userId }).update({
        status: 'ACTIVE_TENANT',
      });

      // Create Sewa record dari Booking
      const tanggalMasuk = new Date(booking.tanggalMasuk);
      const tanggalSelesai = new Date(tanggalMasuk);
      tanggalSelesai.setMonth(tanggalSelesai.getMonth() + booking.durasiButlan);

      await sewaService.createSewa({
        userId: booking.userId,
        kamarId: booking.kamarId,
        tanggalMulai: tanggalMasuk.toISOString(),
        tanggalSelesai: tanggalSelesai.toISOString(),
        durasiButlan: booking.durasiButlan,
      });

      // Return updated booking
      const approvedArray = await (db.orm.public.Booking.where({ id: bookingId }) as any).all();
      return approvedArray[0];
    } catch (error) {
      if (error instanceof AppError) throw error;
      console.error('Approve booking error:', error);
      throw new AppError(500, 'Gagal approve booking');
    }
  }

  // REJECT booking - admin reject pesanan
  async rejectBooking(bookingId: number): Promise<Booking> {
    try {
      const bookingArray = await (db.orm.public.Booking.where({
        id: bookingId,
      }) as any).all();

      const booking = bookingArray[0];

      if (!booking) {
        throw new AppError(404, 'Pesanan tidak ditemukan');
      }

      if (booking.status !== 'PENDING_APPROVAL') {
        throw new AppError(400, 'Pesanan sudah diproses');
      }

      // Update booking status
      await db.orm.public.Booking.where({ id: bookingId }).update({
        status: 'REJECTED',
      });

      // Return updated booking
      const rejectedArray = await (db.orm.public.Booking.where({ id: bookingId }) as any).all();
      return rejectedArray[0];
    } catch (error) {
      if (error instanceof AppError) throw error;
      console.error('Reject booking error:', error);
      throw new AppError(500, 'Gagal reject booking');
    }
  }
}

export const bookingService = new BookingService();
