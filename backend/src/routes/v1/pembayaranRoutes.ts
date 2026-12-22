import { Router } from 'express';
import { pembayaranController } from '../../controllers/pembayaranController.js';
import { authMiddleware } from '../../middlewares/authMiddleware.js';

const router = Router();

// GET all pembayaran (admin)
router.get('/', (req, res, next) => pembayaranController.getAllPembayaran(req, res, next));

// DEBUG: Lihat semua pembayaran
router.get('/debug/all', (req, res, next) =>
  pembayaranController.debugAllPembayaran(req, res, next)
);

// GET pembayaran pending verifikasi (admin)
router.get('/pending-verifikasi', authMiddleware, (req, res, next) =>
  pembayaranController.getPembayaranPendingVerifikasi(req, res, next)
);

// GET pembayaran verified (admin)
router.get('/verified', authMiddleware, (req, res, next) =>
  pembayaranController.getPembayaranVerified(req, res, next)
);

// GET my pembayaran (user - protected)
router.get('/my-pembayaran', authMiddleware, (req, res, next) =>
  pembayaranController.getMyPembayaran(req, res, next)
);

// POST webhook Midtrans (no auth needed - called by Midtrans server)
router.post('/webhook/midtrans', (req, res, next) =>
  pembayaranController.handleMidtransWebhook(req, res, next)
);

// PUT upload bukti transfer (user)
router.put('/:id/bukti', authMiddleware, (req, res, next) =>
  pembayaranController.updatePembayaranWithProof(req, res, next)
);

// PUT approve pembayaran (admin)
router.put('/:id/approve', authMiddleware, (req, res, next) =>
  pembayaranController.approvePembayaran(req, res, next)
);

// PUT reject pembayaran (admin)
router.put('/:id/reject', authMiddleware, (req, res, next) =>
  pembayaranController.rejectPembayaran(req, res, next)
);

// GET pembayaran by ID
router.get('/:id', (req, res, next) =>
  pembayaranController.getPembayaranById(req, res, next)
);

// POST create pembayaran (user membayar tagihan)
router.post('/', authMiddleware, (req, res, next) =>
  pembayaranController.createPembayaran(req, res, next)
);

// PUT update pembayaran status (admin approve/reject) - DEPRECATED, use /approve and /reject
router.put('/:id', authMiddleware, (req, res, next) =>
  pembayaranController.updatePembayaranStatus(req, res, next)
);

export default router;
