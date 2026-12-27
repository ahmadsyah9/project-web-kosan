import { Router } from 'express';
import kamarRoutes from './kamarRoutes.ts';
import userRoutes from './userRoutes.ts'
import sewaRoutes from './sewaRoutes.ts';
import bookingRoutes from './bookingRoutes.ts';
import tagihanRoutes from './tagihanRoutes.ts';
import pembayaranRoutes from './pembayaranRoutes.ts';
import backupRoutes from './backupRoutes.ts';

const router = Router();

router.use('/kamar', kamarRoutes);
router.use('/user', userRoutes);
router.use('/sewa', sewaRoutes);
router.use('/booking', bookingRoutes);
router.use('/tagihan', tagihanRoutes);
router.use('/pembayaran', pembayaranRoutes);
router.use('/backup', backupRoutes);

export default router;