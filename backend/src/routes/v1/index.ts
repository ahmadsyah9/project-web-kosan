import { Router } from 'express';
import kamarRoutes from './kamarRoutes.ts';
import userRoutes from './userRoutes.ts'
import sewaRoutes from './sewaRoutes.ts';
import bookingRoutes from './bookingRoutes.ts';

const router = Router();

router.use('/kamar', kamarRoutes);
router.use('/user', userRoutes);
router.use('/sewa', sewaRoutes);
router.use('/booking', bookingRoutes);

export default router;