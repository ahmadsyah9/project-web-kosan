import { Request, Response, NextFunction } from 'express';
import { kamarService } from '../services/kamarService.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { createKamarSchema, updateKamarSchema } from '../validators/kamarValidator.js';
import { ZodError } from 'zod';

export class KamarController {
  async getAllKamar(req: Request, res: Response, next: NextFunction) {
    try {
      const kamar = await kamarService.getAllKamar();
      sendSuccess(res, 200, 'Data kamar berhasil diambil', kamar);
    } catch (error) {
      next(error);
    }
  }

  async getKamarById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const kamar = await kamarService.getKamarById(Number(id));
      sendSuccess(res, 200, 'Data kamar berhasil diambil', kamar);
    } catch (error) {
      next(error);
    }
  }

  async createKamar(req: Request, res: Response, next: NextFunction) {
    try {
      // Validate input
      const data = createKamarSchema.parse(req.body);
      
      const kamar = await kamarService.createKamar(data);
      sendSuccess(res, 201, 'Kamar berhasil dibuat', kamar);
    } catch (error) {
      if (error instanceof ZodError) {
        sendError(res, 400, error.issues[0]?.message || 'Validasi gagal');
      } else {
        next(error);
      }
    }
  }

  async updateKamar(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user || req.user.role !== 'ADMIN') {
        sendError(res, 403, 'Hanya admin yang bisa mengubah status kamar');
        return;
      }

      const { id } = req.params;
      
      // Validate input
      const data = updateKamarSchema.parse(req.body);
      
      const kamar = await kamarService.updateKamar(Number(id), data);
      sendSuccess(res, 200, 'Kamar berhasil diupdate', kamar);
    } catch (error) {
      if (error instanceof ZodError) {
        sendError(res, 400, error.issues[0]?.message || 'Validasi gagal');
      } else {
        next(error);
      }
    }
  }

  async deleteKamar(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await kamarService.deleteKamar(Number(id));
      sendSuccess(res, 200, 'Kamar berhasil dihapus');
    } catch (error) {
      next(error);
    }
  }

  async resetAllKamarStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const count = await kamarService.resetAllKamarStatus();
      sendSuccess(res, 200, `${count} kamar berhasil di-reset ke KOSONG`, { count });
    } catch (error) {
      next(error);
    }
  }
}

export const kamarController = new KamarController();