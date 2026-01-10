import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { pool } from '../config/database';

export const createBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { professional_id, service_date, service_time, notes } = req.body;
    const customer_id = req.user?.id;

    if (!customer_id) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
      return;
    }

    // Validate professional exists
    const professionalCheck = await pool.query(
      'SELECT id FROM professionals WHERE id = $1',
      [professional_id]
    );

    if (professionalCheck.rows.length === 0) {
      res.status(404).json({
        success: false,
        error: 'Professional not found',
      });
      return;
    }

    // Create booking
    const result = await pool.query(
      `INSERT INTO bookings (customer_id, professional_id, service_date, service_time, notes, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING *`,
      [customer_id, professional_id, service_date, service_time, notes]
    );

    res.status(201).json({
      success: true,
      data: {
        booking: result.rows[0],
      },
      message: 'Booking created successfully',
    });
  } catch (error: any) {
    console.error('Create booking error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create booking',
    });
  }
};

export const getCustomerBookings = async (req: AuthRequest, res: Response): Promise<void> => {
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
        b.*,
        p.business_name,
        u.first_name as professional_first_name,
        u.last_name as professional_last_name,
        p.hourly_rate,
        c.name as category_name
      FROM bookings b
      JOIN professionals p ON b.professional_id = p.id
      JOIN users u ON p.user_id = u.id
      JOIN categories c ON p.category_id = c.id
      WHERE b.customer_id = $1
      ORDER BY b.created_at DESC`,
      [customer_id]
    );

    res.json({
      success: true,
      data: {
        bookings: result.rows,
      },
    });
  } catch (error: any) {
    console.error('Get customer bookings error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch bookings',
    });
  }
};

export const getProfessionalBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user_id = req.user?.id;

    if (!user_id) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
      return;
    }

    // Get professional id from user id
    const profResult = await pool.query(
      'SELECT id FROM professionals WHERE user_id = $1',
      [user_id]
    );

    if (profResult.rows.length === 0) {
      res.status(404).json({
        success: false,
        error: 'Professional profile not found',
      });
      return;
    }

    const professional_id = profResult.rows[0].id;

    const result = await pool.query(
      `SELECT
        b.*,
        u.first_name as customer_first_name,
        u.last_name as customer_last_name,
        u.email as customer_email,
        u.phone as customer_phone
      FROM bookings b
      JOIN users u ON b.customer_id = u.id
      WHERE b.professional_id = $1
      ORDER BY b.created_at DESC`,
      [professional_id]
    );

    res.json({
      success: true,
      data: {
        bookings: result.rows,
      },
    });
  } catch (error: any) {
    console.error('Get professional bookings error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch bookings',
    });
  }
};

export const updateBookingStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const user_id = req.user?.id;

    if (!user_id) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
      return;
    }

    // Validate status
    const validStatuses = ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        error: 'Invalid status',
      });
      return;
    }

    const result = await pool.query(
      'UPDATE bookings SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        success: false,
        error: 'Booking not found',
      });
      return;
    }

    res.json({
      success: true,
      data: {
        booking: result.rows[0],
      },
      message: 'Booking status updated successfully',
    });
  } catch (error: any) {
    console.error('Update booking status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update booking status',
    });
  }
};
