import { Router } from 'express';
import { pembayaranController } from '../../controllers/pembayaranController.js';
import { authMiddleware } from '../../middlewares/authMiddleware.js';

const router = Router();

// GET all pembayaran (admin)
router.get('/', (req, res, next) => pembayaranController.getAllPembayaran(req, res, next));

// GET my pembayaran (user - protected)
router.get('/my-pembayaran', authMiddleware, (req, res, next) =>
  pembayaranController.getMyPembayaran(req, res, next)
);

// POST webhook Midtrans (no auth needed - called by Midtrans server)
router.post('/webhook/midtrans', (req, res, next) =>
  pembayaranController.handleMidtransWebhook(req, res, next)
);

// GET pembayaran by ID
router.get('/:id', (req, res, next) =>
  pembayaranController.getPembayaranById(req, res, next)
);

// POST create pembayaran (user membayar tagihan)
router.post('/', authMiddleware, (req, res, next) =>
  pembayaranController.createPembayaran(req, res, next)
);

// PUT update pembayaran status (admin approve/reject)
router.put('/:id', authMiddleware, (req, res, next) =>
  pembayaranController.updatePembayaranStatus(req, res, next)
);

export default router;
