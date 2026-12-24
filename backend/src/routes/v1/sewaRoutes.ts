import { Router } from 'express';
import { sewaController } from '../../controllers/sewaController.js';
import { authMiddleware, adminOnly } from '../../middlewares/authMiddleware.js';

const router = Router();

// GET semua sewa (admin only)
router.get('/', authMiddleware, adminOnly, (req, res, next) => sewaController.getAllSewa(req, res, next));

// GET sewa penyewa (protected)
router.get('/my-sewa', authMiddleware, (req, res, next) =>
  sewaController.getSewaByUserId(req, res, next)
);

// GET sewa by ID (authenticated)
router.get('/:id', authMiddleware, (req, res, next) =>
  sewaController.getSewaById(req, res, next)
);

// CREATE sewa (protected - penyewa booking)
router.post('/', authMiddleware, (req, res, next) =>
  sewaController.createSewa(req, res, next)
);

// UPDATE sewa (admin only)
router.put('/:id', authMiddleware, adminOnly, (req, res, next) =>
  sewaController.updateSewa(req, res, next)
);

// DELETE sewa (admin only)
router.delete('/:id', authMiddleware, adminOnly, (req, res, next) =>
  sewaController.deleteSewa(req, res, next)
);

export default router;
