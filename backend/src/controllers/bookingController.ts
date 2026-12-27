import { Request, Response, NextFunction } from 'express';
import { bookingService } from '../services/bookingService.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class BookingController {
  // POST /bookings - User pesan kamar
  async createBooking(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        sendError(res, 401, 'User tidak ditemukan');
        return;
      }

      const { kamarId, tanggalMasuk, durasiButlan } = req.body;

      // Basic validation
      if (!kamarId || !tanggalMasuk || !durasiButlan) {
        sendError(res, 400, 'kamarId, tanggalMasuk, durasiButlan wajib diisi');
        return;
      }

      if (![1, 2, 3, 6, 12].includes(durasiButlan)) {
        sendError(res, 400, 'Durasi sewa tidak valid');
        return;
      }

      const booking = await bookingService.createBooking({
        userId: req.user.id,
        kamarId,
        tanggalMasuk: new Date(tanggalMasuk),
        durasiButlan,
      });

      sendSuccess(res, 201, 'Pesanan kamar berhasil dibuat. Menunggu verifikasi admin.', {
        id: booking.id,
        status: booking.status,
        kamarId: booking.kamarId,
        tanggalMasuk: booking.tanggalMasuk,
        durasiButlan: booking.durasiButlan,
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /bookings/me - User lihat pesanan mereka
  async getUserBookings(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        sendError(res, 401, 'User tidak ditemukan');
        return;
      }

      const bookings = await bookingService.getUserBookings(req.user.id);

      sendSuccess(res, 200, 'Pesanan berhasil diambil', bookings);
    } catch (error) {
      next(error);
    }
  }

  // GET /bookings - Admin lihat semua pesanan pending
  async getPendingBookings(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user || req.user.role !== 'ADMIN') {
        sendError(res, 403, 'Hanya admin yang bisa mengakses');
        return;
      }

      const bookings = await bookingService.getPendingBookings();

      sendSuccess(res, 200, 'Pesanan pending berhasil diambil', bookings);
    } catch (error) {
      next(error);
    }
  }

  // PUT /bookings/:id/approve - Admin approve pesanan
  async approveBooking(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user || req.user.role !== 'ADMIN') {
        sendError(res, 403, 'Hanya admin yang bisa mengakses');
        return;
      }

      const { id } = req.params;

      const booking = await bookingService.approveBooking(
        Number(id),
        req.user.id
      );

      sendSuccess(res, 200, 'Pesanan berhasil disetujui', booking);
    } catch (error) {
      next(error);
    }
  }

  // PUT /bookings/:id/reject - Admin reject pesanan
  async rejectBooking(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user || req.user.role !== 'ADMIN') {
        sendError(res, 403, 'Hanya admin yang bisa mengakses');
        return;
      }

      const { id } = req.params;

      const booking = await bookingService.rejectBooking(Number(id));

      sendSuccess(res, 200, 'Pesanan berhasil ditolak', booking);
    } catch (error) {
      next(error);
    }
  }
}

export const bookingController = new BookingController();
