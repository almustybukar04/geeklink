import { Router } from 'express';
import {
  createProfessionalProfile,
  getMyProfile,
  getProfessionalById,
  updateMyProfile,
  uploadVerificationDocument,
  getAllProfessionals,
  searchProfessionals,
  verifyProfessional,
} from '../controllers/professionalController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

/**
 * @route   GET /api/professionals/search
 * @desc    Search professionals
 * @access  Public
 */
router.get('/search', searchProfessionals);

/**
 * @route   GET /api/professionals/me
 * @desc    Get current user's professional profile
 * @access  Private (Professional)
 */
router.get('/me', authenticate, getMyProfile);

/**
 * @route   POST /api/professionals
 * @desc    Create professional profile
 * @access  Private (Professional)
 */
router.post('/', authenticate, authorize('professional'), createProfessionalProfile);

/**
 * @route   PUT /api/professionals/me
 * @desc    Update professional profile
 * @access  Private (Professional)
 */
router.put('/me', authenticate, authorize('professional'), updateMyProfile);

/**
 * @route   POST /api/professionals/verification
 * @desc    Upload verification document (NIN, Police Certificate)
 * @access  Private (Professional)
 */
router.post(
  '/verification',
  authenticate,
  authorize('professional'),
  uploadVerificationDocument
);

/**
 * @route   PUT /api/professionals/:id/verify
 * @desc    Verify professional (Admin only)
 * @access  Private (Admin)
 */
router.put('/:id/verify', authenticate, authorize('admin'), verifyProfessional);

/**
 * @route   GET /api/professionals/:id
 * @desc    Get professional by ID
 * @access  Public
 */
router.get('/:id', getProfessionalById);

/**
 * @route   GET /api/professionals
 * @desc    Get all professionals (with filters)
 * @access  Public
 */
router.get('/', getAllProfessionals);

export default router;
