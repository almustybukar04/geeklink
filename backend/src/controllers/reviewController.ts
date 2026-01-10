import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { pool } from '../config/database';

export const createReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { professional_id, booking_id, rating, review_text } = req.body;
    const customer_id = req.user?.id;

    if (!customer_id) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
      return;
    }

    // Validate rating
    if (rating < 1 || rating > 5) {
      res.status(400).json({
        success: false,
        error: 'Rating must be between 1 and 5',
      });
      return;
    }

    // Check if booking exists and belongs to customer
    const bookingCheck = await pool.query(
      'SELECT id FROM bookings WHERE id = $1 AND customer_id = $2 AND status = $3',
      [booking_id, customer_id, 'completed']
    );

    if (bookingCheck.rows.length === 0) {
      res.status(404).json({
        success: false,
        error: 'Booking not found or not completed',
      });
      return;
    }

    // Check if review already exists
    const existingReview = await pool.query(
      'SELECT id FROM reviews WHERE booking_id = $1',
      [booking_id]
    );

    if (existingReview.rows.length > 0) {
      res.status(400).json({
        success: false,
        error: 'Review already exists for this booking',
      });
      return;
    }

    // Create review
    const result = await pool.query(
      `INSERT INTO reviews (professional_id, customer_id, booking_id, rating, review_text)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [professional_id, customer_id, booking_id, rating, review_text]
    );

    // Update professional's average rating
    await pool.query(
      `UPDATE professionals
       SET average_rating = (
         SELECT AVG(rating)::NUMERIC(3,2)
         FROM reviews
         WHERE professional_id = $1
       ),
       total_reviews = (
         SELECT COUNT(*)
         FROM reviews
         WHERE professional_id = $1
       )
       WHERE id = $1`,
      [professional_id]
    );

    res.status(201).json({
      success: true,
      data: {
        review: result.rows[0],
      },
      message: 'Review created successfully',
    });
  } catch (error: any) {
    console.error('Create review error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create review',
    });
  }
};

export const getProfessionalReviews = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { professional_id } = req.params;

    const result = await pool.query(
      `SELECT
        r.*,
        u.first_name as customer_first_name,
        u.last_name as customer_last_name
      FROM reviews r
      JOIN users u ON r.customer_id = u.id
      WHERE r.professional_id = $1
      ORDER BY r.created_at DESC`,
      [professional_id]
    );

    res.json({
      success: true,
      data: {
        reviews: result.rows,
      },
    });
  } catch (error: any) {
    console.error('Get professional reviews error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch reviews',
    });
  }
};

export const getCustomerReviews = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const customer_id = req.user?.id;

    if (!customer_id) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
      return;
    }

    const result = await pool.query(
      `SELECT
        r.*,
        p.business_name,
        u.first_name as professional_first_name,
        u.last_name as professional_last_name
      FROM reviews r
      JOIN professionals p ON r.professional_id = p.id
      JOIN users u ON p.user_id = u.id
      WHERE r.customer_id = $1
      ORDER BY r.created_at DESC`,
      [customer_id]
    );

    res.json({
      success: true,
      data: {
        reviews: result.rows,
      },
    });
  } catch (error: any) {
    console.error('Get customer reviews error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch reviews',
    });
  }
};
