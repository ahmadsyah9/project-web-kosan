import { Router } from 'express';
import { sewaController } from '../../controllers/sewaController.js';
import { authMiddleware } from '../../middlewares/authMiddleware.js';

const router = Router();

// CREATE booking (public - no auth required)
router.post('/bookings', (req, res, next) =>
  sewaController.createBooking(req, res, next)
);

// GET semua sewa (admin)
router.get('/', (req, res, next) => sewaController.getAllSewa(req, res, next));

// GET sewa penyewa (protected)
router.get('/my-sewa', authMiddleware, (req, res, next) =>
  sewaController.getSewaByUserId(req, res, next)
);

// GET sewa by ID
router.get('/:id', (req, res, next) =>
  sewaController.getSewaById(req, res, next)
);

// CREATE sewa (protected - penyewa booking)
router.post('/', authMiddleware, (req, res, next) =>
  sewaController.createSewa(req, res, next)
);

// UPDATE sewa (admin)
router.put('/:id', authMiddleware, (req, res, next) =>
  sewaController.updateSewa(req, res, next)
);

// DELETE sewa (admin)
router.delete('/:id', authMiddleware, (req, res, next) =>
  sewaController.deleteSewa(req, res, next)
);

export default router;