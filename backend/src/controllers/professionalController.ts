import { Response } from 'express';
import { ProfessionalModel } from '../models/Professional';
import { AuthRequest } from '../types';
import { sanitizeString } from '../utils/validation';

/**
 * Create professional profile
 * POST /api/professionals
 */
export const createProfessionalProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Not authenticated',
      });
      return;
    }

    // Check if user type is professional
    if (req.user.user_type !== 'professional') {
      res.status(403).json({
        success: false,
        error: 'Only professional users can create professional profiles',
      });
      return;
    }

    // Check if professional profile already exists
    const existing = await ProfessionalModel.findByUserId(req.user.user_id);
    if (existing) {
      res.status(409).json({
        success: false,
        error: 'Professional profile already exists',
      });
      return;
    }

    const {
      business_name,
      bio,
      years_of_experience,
      hourly_rate,
      category_id,
      skills,
      service_areas,
    } = req.body;

    const professional = await ProfessionalModel.create(req.user.user_id, {
      business_name: business_name ? sanitizeString(business_name) : undefined,
      bio: bio ? sanitizeString(bio) : undefined,
      years_of_experience: parseInt(years_of_experience) || 0,
      hourly_rate: parseFloat(hourly_rate) || undefined,
      skills: Array.isArray(skills) ? skills : [],
      service_areas: Array.isArray(service_areas) ? service_areas : [],
    } as any);

    // Create a default service with the selected category
    if (category_id && hourly_rate) {
      const categoryQuery = 'SELECT name FROM categories WHERE category_id = $1';
      const categoryResult = await (await import('../config/database')).pool.query(categoryQuery, [category_id]);
      const categoryName = categoryResult.rows[0]?.name || 'Professional Service';

      const serviceQuery = `
        INSERT INTO services (
          professional_id, title, description, category_id,
          price_type, base_price, is_active
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `;

      await (await import('../config/database')).pool.query(serviceQuery, [
        professional.professional_id,
        categoryName,
        bio || 'Professional service',
        category_id,
        'hourly',
        hourly_rate,
        true,
      ]);
    }

    res.status(201).json({
      success: true,
      message: 'Professional profile created successfully',
      data: professional,
    });
  } catch (error) {
    console.error('Create professional profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create professional profile',
    });
  }
};

/**
 * Get current user's professional profile
 * GET /api/professionals/me
 */
export const getMyProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Not authenticated',
      });
      return;
    }

    const professional = await ProfessionalModel.findByUserId(req.user.user_id);

    if (!professional) {
      res.status(404).json({
        success: false,
        error: 'Professional profile not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: professional,
    });
  } catch (error) {
    console.error('Get professional profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch professional profile',
    });
  }
};

/**
 * Get professional profile by ID
 * GET /api/professionals/:id
 */
export const getProfessionalById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const professional = await ProfessionalModel.findById(parseInt(id));

    if (!professional) {
      res.status(404).json({
        success: false,
        error: 'Professional not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: professional,
    });
  } catch (error) {
    console.error('Get professional error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch professional',
    });
  }
};

/**
 * Update professional profile
 * PUT /api/professionals/me
 */
export const updateMyProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Not authenticated',
      });
      return;
    }

    const {
      business_name,
      bio,
      years_of_experience,
      hourly_rate,
      skills,
      service_areas,
      availability_schedule,
    } = req.body;

    const updates: any = {};

    if (business_name) updates.business_name = sanitizeString(business_name);
    if (bio) updates.bio = sanitizeString(bio);
    if (years_of_experience) updates.years_of_experience = parseInt(years_of_experience);
    if (hourly_rate) updates.hourly_rate = parseFloat(hourly_rate);
    if (skills) updates.skills = skills;
    if (service_areas) updates.service_areas = service_areas;
    if (availability_schedule) updates.availability_schedule = availability_schedule;

    const updatedProfessional = await ProfessionalModel.update(
      req.user.user_id,
      updates
    );

    res.status(200).json({
      success: true,
      message: 'Professional profile updated successfully',
      data: updatedProfessional,
    });
  } catch (error) {
    console.error('Update professional profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update professional profile',
    });
  }
};

/**
 * Upload verification document (NIN or Police Certificate)
 * POST /api/professionals/verification
 */
export const uploadVerificationDocument = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Not authenticated',
      });
      return;
    }

    const { document_type, document_url } = req.body;

    // Validate document type
    const validTypes = ['nin', 'police_certificate', 'license', 'certification'];
    if (!document_type || !validTypes.includes(document_type)) {
      res.status(400).json({
        success: false,
        error: 'Invalid document type. Must be one of: nin, police_certificate, license, certification',
      });
      return;
    }

    if (!document_url) {
      res.status(400).json({
        success: false,
        error: 'Document URL is required',
      });
      return;
    }

    await ProfessionalModel.addVerificationDocument(
      req.user.user_id,
      document_type,
      document_url
    );

    res.status(200).json({
      success: true,
      message: 'Verification document uploaded successfully',
    });
  } catch (error) {
    console.error('Upload verification document error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload verification document',
    });
  }
};

/**
 * Get all professionals (with optional filters)
 * GET /api/professionals
 */
export const getAllProfessionals = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const {
      verified,
      skills,
      page = '1',
      limit = '20',
    } = req.query;

    const filters: any = {
      page: parseInt(page as string),
      limit: parseInt(limit as string),
    };

    if (verified !== undefined) {
      filters.isVerified = verified === 'true';
    }

    if (skills) {
      filters.skills = (skills as string).split(',');
    }

    const result = await ProfessionalModel.findAll(filters);

    res.status(200).json({
      success: true,
      data: result.professionals,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total: result.total,
        totalPages: Math.ceil(result.total / filters.limit),
      },
    });
  } catch (error) {
    console.error('Get all professionals error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch professionals',
    });
  }
};

/**
 * Search professionals
 * GET /api/professionals/search
 */
export const searchProfessionals = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { q, page = '1', limit = '20' } = req.query;

    if (!q) {
      res.status(400).json({
        success: false,
        error: 'Search query is required',
      });
      return;
    }

    const result = await ProfessionalModel.search(
      q as string,
      parseInt(page as string),
      parseInt(limit as string)
    );

    res.status(200).json({
      success: true,
      data: result.professionals,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total: result.total,
        totalPages: Math.ceil(result.total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('Search professionals error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search professionals',
    });
  }
};

/**
 * Verify professional (Admin only)
 * PUT /api/professionals/:id/verify
 */
export const verifyProfessional = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Not authenticated',
      });
      return;
    }

    if (req.user.user_type !== 'admin') {
      res.status(403).json({
        success: false,
        error: 'Only admins can verify professionals',
      });
      return;
    }

    const { id } = req.params;
    const { is_verified } = req.body;

    await ProfessionalModel.updateVerificationStatus(
      parseInt(id),
      is_verified === true
    );

    res.status(200).json({
      success: true,
      message: `Professional ${is_verified ? 'verified' : 'unverified'} successfully`,
    });
  } catch (error) {
    console.error('Verify professional error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update verification status',
    });
  }
};
