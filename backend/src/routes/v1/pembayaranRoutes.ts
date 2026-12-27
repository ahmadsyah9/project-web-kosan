import { Router } from 'express';
import { pembayaranController } from '../../controllers/pembayaranController.js';
import { authMiddleware, adminOnly } from '../../middlewares/authMiddleware.js';

const router = Router();

// GET all pembayaran (admin only)
router.get('/', authMiddleware, adminOnly, (req, res, next) => pembayaranController.getAllPembayaran(req, res, next));

// GET pembayaran pending verifikasi (admin)
router.get('/pending-verifikasi', authMiddleware, adminOnly, (req, res, next) =>
  pembayaranController.getPembayaranPendingVerifikasi(req, res, next)
);

// GET pembayaran verified (admin)
router.get('/verified', authMiddleware, adminOnly, (req, res, next) =>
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
router.put('/:id/approve', authMiddleware, adminOnly, (req, res, next) =>
  pembayaranController.approvePembayaran(req, res, next)
);

// PUT reject pembayaran (admin)
router.put('/:id/reject', authMiddleware, adminOnly, (req, res, next) =>
  pembayaranController.rejectPembayaran(req, res, next)
);

// GET pembayaran by ID (authenticated only)
router.get('/:id', authMiddleware, (req, res, next) =>
  pembayaranController.getPembayaranById(req, res, next)
);

// POST create pembayaran (user membayar tagihan)
router.post('/', authMiddleware, (req, res, next) =>
  pembayaranController.createPembayaran(req, res, next)
);

// PUT update pembayaran status - DEPRECATED, use /approve and /reject
router.put('/:id', authMiddleware, adminOnly, (req, res, next) =>
  pembayaranController.updatePembayaranStatus(req, res, next)
);

export default router;
