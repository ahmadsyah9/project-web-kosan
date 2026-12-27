import { Router } from 'express';
import { userController } from '../../controllers/userController.ts';
import { authMiddleware, adminOnly } from '../../middlewares/authMiddleware.ts';

const router = Router();

// GET all users (admin only)
router.get('/', authMiddleware, adminOnly, (req, res, next) =>
  userController.getAllUsers(req, res, next)
);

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

// PUT update profile (protected)
router.put('/profile', authMiddleware, (req, res, next) =>
  userController.updateProfile(req, res, next)
);

// PUT promote user to admin (use self-promote endpoint - will check in controller)
router.put('/:userId/promote-admin', authMiddleware, (req, res, next) =>
  userController.promoteToAdmin(req, res, next)
);

// DELETE user (admin only)
router.delete('/:userId', authMiddleware, adminOnly, (req, res, next) =>
  userController.deleteUser(req, res, next)
);

export default router;