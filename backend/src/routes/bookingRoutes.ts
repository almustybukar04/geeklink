import express from 'express';
import { authenticate, authorize } from '../middleware/auth';
import {
  createBooking,
  getCustomerBookings,
  getProfessionalBookings,
  updateBookingStatus,
} from '../controllers/bookingController';

const router = express.Router();

// All booking routes require authentication
router.use(authenticate);

// Create a new booking (customers only)
router.post('/', authorize('customer'), createBooking);

// Get customer's bookings
router.get('/customer', authorize('customer'), getCustomerBookings);

// Get professional's bookings
router.get('/professional', authorize('professional'), getProfessionalBookings);

// Update booking status
router.put('/:id/status', updateBookingStatus);

export default router;
