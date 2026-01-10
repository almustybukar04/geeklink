import { pool } from '../config/database';
import { IProfessional } from '../types';

export class ProfessionalModel {
  /**
   * Create professional profile
   */
  static async create(userId: number, data: Partial<IProfessional>): Promise<IProfessional> {
    const query = `
      INSERT INTO professionals (
        user_id, business_name, bio, years_of_experience, hourly_rate,
        skills, service_areas
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const values = [
      userId,
      data.business_name || null,
      data.bio || null,
      data.years_of_experience || 0,
      data.hourly_rate || null,
      JSON.stringify(data.skills || []),
      JSON.stringify(data.service_areas || []),
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  /**
   * Find professional by user ID
   */
  static async findByUserId(userId: number): Promise<IProfessional | null> {
    const query = `
      SELECT * FROM professionals
      WHERE user_id = $1
    `;

    const result = await pool.query(query, [userId]);
    return result.rows[0] || null;
  }

  /**
   * Find professional by ID
   */
  static async findById(professionalId: number): Promise<IProfessional | null> {
    const query = `
      SELECT p.*, u.first_name, u.last_name, u.email, u.avatar_url
      FROM professionals p
      JOIN users u ON p.user_id = u.user_id
      WHERE p.professional_id = $1
    `;

    const result = await pool.query(query, [professionalId]);
    return result.rows[0] || null;
  }

  /**
   * Update professional profile
   */
  static async update(
    userId: number,
    updates: Partial<IProfessional>
  ): Promise<IProfessional> {
    const allowedFields = [
      'business_name',
      'bio',
      'years_of_experience',
      'hourly_rate',
      'skills',
      'service_areas',
      'availability_schedule',
    ];

    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    Object.keys(updates).forEach((key) => {
      if (allowedFields.includes(key) && updates[key as keyof IProfessional] !== undefined) {
        const value = updates[key as keyof IProfessional];
        if (key === 'skills' || key === 'service_areas' || key === 'availability_schedule') {
          fields.push(`${key} = $${paramIndex}`);
          values.push(JSON.stringify(value));
        } else {
          fields.push(`${key} = $${paramIndex}`);
          values.push(value);
        }
        paramIndex++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(userId);
    const query = `
      UPDATE professionals
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $${paramIndex}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  /**
   * Add verification document
   */
  static async addVerificationDocument(
    userId: number,
    documentType: string,
    documentUrl: string
  ): Promise<void> {
    const query = `
      UPDATE professionals
      SET verification_documents =
        COALESCE(verification_documents, '{}'::jsonb) ||
        jsonb_build_object($2, $3),
        updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $1
    `;

    await pool.query(query, [userId, documentType, documentUrl]);
  }

  /**
   * Update verification status
   */
  static async updateVerificationStatus(
    professionalId: number,
    isVerified: boolean
  ): Promise<void> {
    const query = `
      UPDATE professionals
      SET is_verified = $1, updated_at = CURRENT_TIMESTAMP
      WHERE professional_id = $2
    `;

    await pool.query(query, [isVerified, professionalId]);
  }

  /**
   * Get all professionals (with filters)
   */
  static async findAll(filters: {
    isVerified?: boolean;
    skills?: string[];
    page?: number;
    limit?: number;
  }): Promise<{ professionals: IProfessional[]; total: number }> {
    const { isVerified, skills, page = 1, limit = 20 } = filters;
    const offset = (page - 1) * limit;

    let whereConditions: string[] = [];
    let params: any[] = [];
    let paramIndex = 1;

    if (isVerified !== undefined) {
      whereConditions.push(`p.is_verified = $${paramIndex}`);
      params.push(isVerified);
      paramIndex++;
    }

    if (skills && skills.length > 0) {
      whereConditions.push(`p.skills ?| $${paramIndex}`);
      params.push(skills);
      paramIndex++;
    }

    const whereClause = whereConditions.length > 0
      ? `WHERE ${whereConditions.join(' AND ')}`
      : '';

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM professionals p
      ${whereClause}
    `;
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].total);

    // Get professionals
    params.push(limit, offset);
    const query = `
      SELECT p.*, u.first_name, u.last_name, u.email, u.avatar_url
      FROM professionals p
      JOIN users u ON p.user_id = u.user_id
      ${whereClause}
      ORDER BY p.average_rating DESC, p.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    const result = await pool.query(query, params);

    return {
      professionals: result.rows,
      total,
    };
  }

  /**
   * Search professionals
   */
  static async search(searchTerm: string, page = 1, limit = 20): Promise<any> {
    const offset = (page - 1) * limit;

    const query = `
      SELECT p.*, u.first_name, u.last_name, u.avatar_url,
        ts_rank(
          to_tsvector('english',
            COALESCE(p.business_name, '') || ' ' ||
            COALESCE(p.bio, '') || ' ' ||
            COALESCE(u.first_name, '') || ' ' ||
            COALESCE(u.last_name, '')
          ),
          plainto_tsquery('english', $1)
        ) as rank
      FROM professionals p
      JOIN users u ON p.user_id = u.user_id
      WHERE to_tsvector('english',
        COALESCE(p.business_name, '') || ' ' ||
        COALESCE(p.bio, '') || ' ' ||
        COALESCE(u.first_name, '') || ' ' ||
        COALESCE(u.last_name, '')
      ) @@ plainto_tsquery('english', $1)
      ORDER BY rank DESC, p.average_rating DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await pool.query(query, [searchTerm, limit, offset]);

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM professionals p
      JOIN users u ON p.user_id = u.user_id
      WHERE to_tsvector('english',
        COALESCE(p.business_name, '') || ' ' ||
        COALESCE(p.bio, '') || ' ' ||
        COALESCE(u.first_name, '') || ' ' ||
        COALESCE(u.last_name, '')
      ) @@ plainto_tsquery('english', $1)
    `;

    const countResult = await pool.query(countQuery, [searchTerm]);

    return {
      professionals: result.rows,
      total: parseInt(countResult.rows[0].total),
    };
  }
}
