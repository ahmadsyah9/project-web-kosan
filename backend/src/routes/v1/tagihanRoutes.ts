import { Router } from 'express';
import { tagihanController } from '../../controllers/tagihanController.js';
import { authMiddleware } from '../../middlewares/authMiddleware.js';

const router = Router();

// GET all tagihan (admin)
router.get('/', (req, res, next) => tagihanController.getAllTagihan(req, res, next));

// GET my tagihan (penyewa - protected)
router.get('/my-tagihan', authMiddleware, (req, res, next) =>
  tagihanController.getMyTagihan(req, res, next)
);

// GET tagihan by sewa ID
router.get('/sewa/:sewaId', (req, res, next) =>
  tagihanController.getTagihanBySewaId(req, res, next)
);

// GET tagihan by ID
router.get('/:id', (req, res, next) =>
  tagihanController.getTagihanById(req, res, next)
);

// PUT update tagihan status (admin)
router.put('/:id', authMiddleware, (req, res, next) =>
  tagihanController.updateTagihanStatus(req, res, next)
);

export default router;
