import express from 'express';
import { authenticate, authorize } from '../middleware/auth';
import {
  getPendingProfessionals,
  getAllUsers,
  getAdminStats,
} from '../controllers/adminController';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

// Get pending verification professionals
router.get('/professionals/pending', getPendingProfessionals);

// Get all users
router.get('/users', getAllUsers);

// Get platform statistics
router.get('/stats', getAdminStats);

export default router;
