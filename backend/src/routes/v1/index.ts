import { Router } from 'express';
import kamarRoutes from './kamarRoutes.ts';
import userRoutes from './userRoutes.ts'
import sewaRoutes from './sewaRoutes.ts';

const router = Router();

router.use('/kamar', kamarRoutes);
router.use('/user', userRoutes);
router.use('/sewa', sewaRoutes);
// router.use('/sewa', sewaRoutes); // nanti

export default router;