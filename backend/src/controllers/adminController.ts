import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { pool } from '../config/database';

export const getPendingProfessionals = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT
        p.id,
        p.user_id,
        u.email,
        u.first_name,
        u.last_name,
        p.business_name,
        c.name as category_name,
        p.is_verified,
        p.nin_verified,
        p.police_certificate_verified,
        p.created_at
      FROM professionals p
      JOIN users u ON p.user_id = u.id
      JOIN categories c ON p.category_id = c.id
      WHERE p.is_verified = false OR p.nin_verified = false OR p.police_certificate_verified = false
      ORDER BY p.created_at DESC
    `);

    res.json({
      success: true,
      data: {
        professionals: result.rows,
      },
    });
  } catch (error: any) {
    console.error('Get pending professionals error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch pending professionals',
    });
  }
};

export const getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        email,
        first_name,
        last_name,
        user_type,
        is_active,
        created_at
      FROM users
      ORDER BY created_at DESC
    `);

    res.json({
      success: true,
      data: {
        users: result.rows,
      },
    });
  } catch (error: any) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch users',
    });
  }
};

export const getAdminStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [usersResult, professionalsResult, verifiedResult, pendingResult] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM users'),
      pool.query('SELECT COUNT(*) FROM professionals'),
      pool.query('SELECT COUNT(*) FROM professionals WHERE is_verified = true'),
      pool.query('SELECT COUNT(*) FROM professionals WHERE is_verified = false'),
    ]);

    res.json({
      success: true,
      data: {
        totalUsers: parseInt(usersResult.rows[0].count),
        totalProfessionals: parseInt(professionalsResult.rows[0].count),
        verifiedProfessionals: parseInt(verifiedResult.rows[0].count),
        pendingVerification: parseInt(pendingResult.rows[0].count),
      },
    });
  } catch (error: any) {
    console.error('Get admin stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch statistics',
    });
  }
};
