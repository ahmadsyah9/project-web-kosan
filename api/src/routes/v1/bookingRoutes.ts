import { Router } from 'express';
import { bookingController } from '../../controllers/bookingController.js';
import { authMiddleware } from '../../middlewares/authMiddleware.js';

const router = Router();

// All booking routes require auth
router.use(authMiddleware);

// User routes
router.post('/', bookingController.createBooking.bind(bookingController));
router.get('/me', bookingController.getUserBookings.bind(bookingController));

// Admin routes
router.get('/', bookingController.getPendingBookings.bind(bookingController));
router.put('/:id/approve', bookingController.approveBooking.bind(bookingController));
router.put('/:id/reject', bookingController.rejectBooking.bind(bookingController));

export default router;
