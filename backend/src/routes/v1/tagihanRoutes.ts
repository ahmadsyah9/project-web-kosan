import { Router } from 'express';
import { tagihanController } from '../../controllers/tagihanController.js';
import { authMiddleware, adminOnly } from '../../middlewares/authMiddleware.js';

const router = Router();

// GET all tagihan (admin only)
router.get('/', authMiddleware, adminOnly, (req, res, next) => tagihanController.getAllTagihan(req, res, next));

// GET my tagihan (penyewa - protected)
router.get('/my-tagihan', authMiddleware, (req, res, next) =>
  tagihanController.getMyTagihan(req, res, next)
);

// GET tagihan by sewa ID (authenticated)
router.get('/sewa/:sewaId', authMiddleware, (req, res, next) =>
  tagihanController.getTagihanBySewaId(req, res, next)
);

// GET tagihan by ID (authenticated)
router.get('/:id', authMiddleware, (req, res, next) =>
  tagihanController.getTagihanById(req, res, next)
);

// PUT update tagihan status (admin only)
router.put('/:id', authMiddleware, adminOnly, (req, res, next) =>
  tagihanController.updateTagihanStatus(req, res, next)
);

export default router;
