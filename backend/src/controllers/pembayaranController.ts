import { Request, Response, NextFunction } from 'express';
import { pembayaranService } from '../services/pembayaranService.js';
import { midtransService } from '../services/midtransService.js';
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

      // For now, only support VA transfer via Midtrans
      if (metode !== 'TRANSFER_BANK') {
        sendError(res, 400, 'Hanya metode TRANSFER_BANK (VA Midtrans) yang didukung');
        return;
      }

      // Create pembayaran record first
      const pembayaran = await pembayaranService.createPembayaran({
        tagihanId: Number(tagihanId),
        jumlah: Number(jumlah),
        metode,
      });

      // Generate Midtrans payment
      const orderId = `ORDER-${pembayaran.id}-${Date.now()}`;
      const midtransResult = await midtransService.createVAPayment({
        orderId,
        amount: jumlah,
        description: `Pembayaran Tagihan #${tagihanId}`,
        userId: req.user.id.toString(),
        tagihanId: tagihanId.toString(),
      });

      // Update pembayaran with Midtrans transaction ID
      const updatedPembayaran = await pembayaranService.updatePembayaranStatus(
        pembayaran.id,
        'PENDING',
      );

      sendSuccess(res, 201, 'Pembayaran berhasil dibuat', {
        pembayaran: updatedPembayaran,
        snapToken: midtransResult.snapToken,
        redirectUrl: midtransResult.redirectUrl,
      });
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

  async handleMidtransWebhook(req: Request, res: Response, next: NextFunction) {
    try {
      const notification = req.body;

      // Verify signature
      const isValid = midtransService.verifySignature(
        notification.order_id,
        notification.status_code,
        notification.gross_amount,
        process.env.MIDTRANS_SERVER_KEY || '',
        notification.signature_key,
      );

      if (!isValid) {
        sendError(res, 401, 'Invalid signature');
        return;
      }

      // Parse order ID to get pembayaran ID
      const orderId = notification.order_id;
      const pembayaranId = Number(orderId.split('-')[1]);

      if (!pembayaranId) {
        sendError(res, 400, 'Invalid order ID');
        return;
      }

      // Map Midtrans status to our pembayaran status
      let pembayaranStatus = 'PENDING';
      if (
        notification.transaction_status === 'capture' ||
        notification.transaction_status === 'settlement'
      ) {
        pembayaranStatus = 'SUKSES';
      } else if (notification.transaction_status === 'deny' || notification.transaction_status === 'cancel') {
        pembayaranStatus = 'GAGAL';
      }

      // Update pembayaran status
      await pembayaranService.updatePembayaranStatus(pembayaranId, pembayaranStatus);

      sendSuccess(res, 200, 'Webhook processed successfully', {
        orderId: notification.order_id,
        status: pembayaranStatus,
      });
    } catch (error) {
      console.error('Webhook error:', error);
      next(error);
    }
  }
}

export const pembayaranController = new PembayaranController();
