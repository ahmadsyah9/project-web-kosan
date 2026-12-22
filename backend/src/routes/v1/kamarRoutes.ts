import { Router } from 'express';
import { kamarController } from '../../controllers/kamarController.js';
import { authMiddleware, adminOnly } from '../../middlewares/authMiddleware.js';

const router = Router();

// GET semua kamar (public, tapi bisa dengan auth)
router.get('/', (req, res, next) => kamarController.getAllKamar(req, res, next));

// GET kamar by ID (public)
router.get('/:id', (req, res, next) => kamarController.getKamarById(req, res, next));

// CREATE kamar (admin only - temp disable for testing)
router.post('/', authMiddleware, (req, res, next) =>
  kamarController.createKamar(req, res, next)
);

// UPDATE kamar (admin only - temp disable for testing)
router.put('/:id', authMiddleware, (req, res, next) =>
  kamarController.updateKamar(req, res, next)
);

// DELETE kamar (admin only - temp disable for testing)
router.delete('/:id', authMiddleware, (req, res, next) =>
  kamarController.deleteKamar(req, res, next)
);

// RESET all kamar status (utility/debug endpoint)
router.post('/reset/all-status', (req, res, next) =>
  kamarController.resetAllKamarStatus(req, res, next)
);

export default router;