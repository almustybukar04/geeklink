import { Router } from 'express';
import authRoutes from './authRoutes';
import professionalRoutes from './professionalRoutes';
import adminRoutes from './adminRoutes';
import bookingRoutes from './bookingRoutes';
import reviewRoutes from './reviewRoutes';

const router = Router();

// Mount routes
router.use('/auth', authRoutes);
router.use('/professionals', professionalRoutes);
router.use('/admin', adminRoutes);
router.use('/bookings', bookingRoutes);
router.use('/reviews', reviewRoutes);

// Health check for API routes
router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'API routes are working',
    timestamp: new Date().toISOString(),
  });
});

export default router;
