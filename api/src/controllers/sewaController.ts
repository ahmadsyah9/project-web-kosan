import { Request, Response, NextFunction } from 'express';
import { sewaService } from '../services/sewaService.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { createSewaSchema, updateSewaSchema, createBookingSchema } from '../validators/sewaValidator.js';
import { generateToken } from '../utils/jwt.js';
import { ZodError } from 'zod';

export class SewaController {
  async getAllSewa(req: Request, res: Response, next: NextFunction) {
    try {
      const sewa = await sewaService.getAllSewa();
      sendSuccess(res, 200, 'Data sewa berhasil diambil', sewa);
    } catch (error) {
      next(error);
    }
  }

  async getSewaById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const sewa = await sewaService.getSewaById(Number(id));
      sendSuccess(res, 200, 'Data sewa berhasil diambil', sewa);
    } catch (error) {
      next(error);
    }
  }

  async getSewaByUserId(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        sendError(res, 401, 'User tidak ditemukan');
        return;
      }

      const sewa = await sewaService.getSewaByUserId(req.user.id);
      sendSuccess(res, 200, 'Data sewa berhasil diambil', sewa);
    } catch (error) {
      next(error);
    }
  }

  async createSewa(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        sendError(res, 401, 'User tidak ditemukan');
        return;
      }

      // Validate input
      const data = createSewaSchema.parse(req.body);
      
      const sewa = await sewaService.createSewa({
        userId: req.user.id,
        kamarId: data.kamarId,
        tanggalMulai: data.tanggalMulai,
        tanggalSelesai: data.tanggalSelesai,
      });

      sendSuccess(res, 201, 'Sewa berhasil dibuat', sewa);
    } catch (error) {
      if (error instanceof ZodError) {
        sendError(res, 400, error.issues[0]?.message || 'Validasi gagal');
      } else {
        next(error);
      }
    }
  }

  async updateSewa(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      
      // Validate input
      const data = updateSewaSchema.parse(req.body);
      
      const sewa = await sewaService.updateSewa(Number(id), data);
      sendSuccess(res, 200, 'Sewa berhasil diupdate', sewa);
    } catch (error) {
      if (error instanceof ZodError) {
        sendError(res, 400, error.issues[0]?.message || 'Validasi gagal');
      } else {
        next(error);
      }
    }
  }

  async deleteSewa(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await sewaService.deleteSewa(Number(id));
      sendSuccess(res, 200, 'Sewa berhasil dihapus');
    } catch (error) {
      next(error);
    }
  }

  async createBooking(req: Request, res: Response, next: NextFunction) {
    try {
      // Validate input
      const data = createBookingSchema.parse(req.body);

      // Create booking (user + sewa)
      const result = await sewaService.createBooking(data);

      // Generate token
      const token = generateToken({
        id: result.user.id,
        email: result.user.email,
        role: result.user.role,
      });

      sendSuccess(res, 201, 'Booking berhasil dibuat', {
        user: result.user,
        sewa: result.sewa,
        token,
      });
    } catch (error) {
      if (error instanceof ZodError) {
        sendError(res, 400, error.issues[0]?.message || 'Validasi gagal');
      } else {
        next(error);
      }
    }
  }
}

export const sewaController = new SewaController();