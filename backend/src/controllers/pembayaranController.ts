import { Request, Response, NextFunction } from 'express';
import { pembayaranService } from '../services/pembayaranService.js';
import { sendSuccess, sendError } from '../utils/response.js';

export class PembayaranController {
  async getAllPembayaran(req: Request, res: Response, next: NextFunction) {
    try {
      const pembayaran = await pembayaranService.getAllPembayaran();
      sendSuccess(res, 200, 'Data pembayaran berhasil diambil', pembayaran);
    } catch (error) {
      next(error);
    }
  }

  async getPembayaranById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const pembayaran = await pembayaranService.getPembayaranById(Number(id));
      sendSuccess(res, 200, 'Data pembayaran berhasil diambil', pembayaran);
    } catch (error) {
      next(error);
    }
  }

  async getMyPembayaran(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        sendError(res, 401, 'User tidak ditemukan');
        return;
      }

      const pembayaran = await pembayaranService.getPembayaranByUserId(req.user.id);
      sendSuccess(res, 200, 'Data pembayaran berhasil diambil', pembayaran);
    } catch (error) {
      next(error);
    }
  }

  async createPembayaran(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        sendError(res, 401, 'User tidak ditemukan');
        return;
      }

      const { tagihanId, jumlah, metode } = req.body;

      if (!tagihanId || !jumlah || !metode) {
        sendError(res, 400, 'Data pembayaran tidak lengkap');
        return;
      }

      if (!['TRANSFER_BANK', 'E_WALLET', 'QRIS', 'TUNAI'].includes(metode)) {
        sendError(res, 400, 'Metode pembayaran tidak valid');
        return;
      }

      const pembayaran = await pembayaranService.createPembayaran({
        tagihanId: Number(tagihanId),
        jumlah: Number(jumlah),
        metode,
      });

      sendSuccess(res, 201, 'Pembayaran berhasil dibuat', pembayaran);
    } catch (error) {
      next(error);
    }
  }

  async updatePembayaranStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status || !['PENDING', 'SUKSES', 'GAGAL'].includes(status)) {
        sendError(res, 400, 'Status tidak valid');
        return;
      }

      const pembayaran = await pembayaranService.updatePembayaranStatus(Number(id), status);
      sendSuccess(res, 200, 'Pembayaran berhasil diupdate', pembayaran);
    } catch (error) {
      next(error);
    }
  }
}

export const pembayaranController = new PembayaranController();
