import express from 'express';
import { authenticate, authorize } from '../middleware/auth';
import {
  createReview,
  getProfessionalReviews,
  getCustomerReviews,
} from '../controllers/reviewController';

const router = express.Router();

// All review routes require authentication
router.use(authenticate);

// Create a new review (customers only)
router.post('/', authorize('customer'), createReview);

// Get reviews for a specific professional (public)
router.get('/professional/:professional_id', getProfessionalReviews);

// Get customer's reviews
router.get('/customer', authorize('customer'), getCustomerReviews);

export default router;
