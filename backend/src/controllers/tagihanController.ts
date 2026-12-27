import { Request, Response, NextFunction } from 'express';
import { tagihanService } from '../services/tagihanService.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class TagihanController {
  async getAllTagihan(req: Request, res: Response, next: NextFunction) {
    try {
      const tagihan = await tagihanService.getAllTagihan();
      sendSuccess(res, 200, 'Data tagihan berhasil diambil', tagihan);
    } catch (error) {
      next(error);
    }
  }

  async getTagihanById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const tagihan = await tagihanService.getTagihanById(Number(id));
      sendSuccess(res, 200, 'Data tagihan berhasil diambil', tagihan);
    } catch (error) {
      next(error);
    }
  }

  async getTagihanBySewaId(req: Request, res: Response, next: NextFunction) {
    try {
      const { sewaId } = req.params;
      const tagihan = await tagihanService.getTagihanBySewaId(Number(sewaId));
      sendSuccess(res, 200, 'Data tagihan berhasil diambil', tagihan);
    } catch (error) {
      next(error);
    }
  }

  async getMyTagihan(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        sendError(res, 401, 'User tidak ditemukan');
        return;
      }

      const tagihan = await tagihanService.getTagihanByUserId(req.user.id);
      sendSuccess(res, 200, 'Data tagihan berhasil diambil', tagihan);
    } catch (error) {
      next(error);
    }
  }

  async updateTagihanStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status || !['BELUM_LUNAS', 'LUNAS'].includes(status)) {
        sendError(res, 400, 'Status tidak valid');
        return;
      }

      const tagihan = await tagihanService.updateTagihanStatus(Number(id), status);
      sendSuccess(res, 200, 'Tagihan berhasil diupdate', tagihan);
    } catch (error) {
      next(error);
    }
  }
}

export const tagihanController = new TagihanController();
