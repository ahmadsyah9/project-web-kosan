import { Router } from 'express';
import { userController } from '../../controllers/userController.ts';
import { authMiddleware } from '../../middlewares/authMiddleware.ts';

const router = Router();

// REGISTER
router.post('/register', (req, res, next) =>
  userController.register(req, res, next)
);

// LOGIN
router.post('/login', (req, res, next) =>
  userController.login(req, res, next)
);

// GET current user profile (protected)
router.get('/profile', authMiddleware, (req, res, next) =>
  userController.getProfile(req, res, next)
);

// UPDATE user profile (protected)
router.put('/profile', authMiddleware, (req, res, next) =>
  userController.updateProfile(req, res, next)
);

export default router;