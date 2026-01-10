import { pool } from '../config/database';
import { IUser, RegisterInput, UserType } from '../types';

export class UserModel {
  /**
   * Create a new user
   */
  static async create(userData: RegisterInput & { password_hash: string }): Promise<IUser> {
    const query = `
      INSERT INTO users (email, password_hash, first_name, last_name, phone, user_type)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING user_id, email, first_name, last_name, phone, user_type,
                avatar_url, email_verified, created_at, updated_at
    `;

    const values = [
      userData.email,
      userData.password_hash,
      userData.first_name,
      userData.last_name,
      userData.phone || null,
      userData.user_type,
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  /**
   * Find user by email
   */
  static async findByEmail(email: string): Promise<IUser | null> {
    const query = `
      SELECT * FROM users
      WHERE email = $1 AND deleted_at IS NULL
    `;

    const result = await pool.query(query, [email]);
    return result.rows[0] || null;
  }

  /**
   * Find user by ID
   */
  static async findById(userId: number): Promise<IUser | null> {
    const query = `
      SELECT user_id, email, first_name, last_name, phone, user_type,
             avatar_url, email_verified, created_at, updated_at
      FROM users
      WHERE user_id = $1 AND deleted_at IS NULL
    `;

    const result = await pool.query(query, [userId]);
    return result.rows[0] || null;
  }

  /**
   * Update user
   */
  static async update(userId: number, updates: Partial<IUser>): Promise<IUser> {
    const allowedFields = ['first_name', 'last_name', 'phone', 'avatar_url'];
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    Object.keys(updates).forEach((key) => {
      if (allowedFields.includes(key) && updates[key as keyof IUser] !== undefined) {
        fields.push(`${key} = $${paramIndex}`);
        values.push(updates[key as keyof IUser]);
        paramIndex++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(userId);
    const query = `
      UPDATE users
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $${paramIndex} AND deleted_at IS NULL
      RETURNING user_id, email, first_name, last_name, phone, user_type,
                avatar_url, email_verified, created_at, updated_at
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  /**
   * Verify user email
   */
  static async verifyEmail(userId: number): Promise<void> {
    const query = `
      UPDATE users
      SET email_verified = TRUE, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $1
    `;

    await pool.query(query, [userId]);
  }

  /**
   * Soft delete user
   */
  static async softDelete(userId: number): Promise<void> {
    const query = `
      UPDATE users
      SET deleted_at = CURRENT_TIMESTAMP
      WHERE user_id = $1
    `;

    await pool.query(query, [userId]);
  }

  /**
   * Check if email exists
   */
  static async emailExists(email: string): Promise<boolean> {
    const query = `
      SELECT EXISTS(
        SELECT 1 FROM users
        WHERE email = $1 AND deleted_at IS NULL
      ) as exists
    `;

    const result = await pool.query(query, [email]);
    return result.rows[0].exists;
  }

  /**
   * Get user with role
   */
  static async getUserWithRoles(userId: number): Promise<any> {
    const query = `
      SELECT
        u.user_id, u.email, u.first_name, u.last_name, u.user_type,
        u.avatar_url, u.email_verified,
        json_agg(
          json_build_object(
            'role_id', r.role_id,
            'name', r.name,
            'permissions', r.permissions
          )
        ) FILTER (WHERE r.role_id IS NOT NULL) as roles
      FROM users u
      LEFT JOIN user_roles ur ON u.user_id = ur.user_id
      LEFT JOIN roles r ON ur.role_id = r.role_id
      WHERE u.user_id = $1 AND u.deleted_at IS NULL
      GROUP BY u.user_id
    `;

    const result = await pool.query(query, [userId]);
    return result.rows[0] || null;
  }
}
