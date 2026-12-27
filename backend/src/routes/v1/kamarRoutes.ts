import { Router } from 'express';
import { kamarController } from '../../controllers/kamarController.js';
import { authMiddleware, adminOnly } from '../../middlewares/authMiddleware.js';

const router = Router();

// GET semua kamar (public — calon penyewa perlu lihat kamar tersedia)
router.get('/', (req, res, next) => kamarController.getAllKamar(req, res, next));

// GET kamar by ID (public)
router.get('/:id', (req, res, next) => kamarController.getKamarById(req, res, next));

// CREATE kamar (admin only)
router.post('/', authMiddleware, adminOnly, (req, res, next) =>
  kamarController.createKamar(req, res, next)
);

// UPDATE kamar (admin only)
router.put('/:id', authMiddleware, adminOnly, (req, res, next) =>
  kamarController.updateKamar(req, res, next)
);

// DELETE kamar (admin only)
router.delete('/:id', authMiddleware, adminOnly, (req, res, next) =>
  kamarController.deleteKamar(req, res, next)
);

// RESET all kamar status (admin only)
router.post('/reset/all-status', authMiddleware, adminOnly, (req, res, next) =>
  kamarController.resetAllKamarStatus(req, res, next)
);

export default router;
