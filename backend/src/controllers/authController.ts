import { Request, Response } from 'express';
import { UserModel } from '../models/User';
import { hashPassword, comparePassword, generateToken } from '../utils/auth';
import {
  isValidEmail,
  isValidPassword,
  isValidPhone,
  isValidUserType,
  sanitizeString,
} from '../utils/validation';
import { RegisterInput, LoginInput, AuthRequest } from '../types';

/**
 * Register a new user
 * POST /api/auth/register
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      email,
      password,
      first_name,
      last_name,
      phone,
      user_type,
    }: RegisterInput = req.body;

    // Validation
    if (!email || !password || !first_name || !last_name || !user_type) {
      res.status(400).json({
        success: false,
        error: 'Please provide all required fields',
      });
      return;
    }

    if (!isValidEmail(email)) {
      res.status(400).json({
        success: false,
        error: 'Please provide a valid email address',
      });
      return;
    }

    if (!isValidPassword(password)) {
      res.status(400).json({
        success: false,
        error:
          'Password must be at least 8 characters and contain uppercase, lowercase, and number',
      });
      return;
    }

    if (!isValidUserType(user_type)) {
      res.status(400).json({
        success: false,
        error: 'Invalid user type',
      });
      return;
    }

    if (phone && !isValidPhone(phone)) {
      res.status(400).json({
        success: false,
        error: 'Please provide a valid phone number',
      });
      return;
    }

    // Check if email already exists
    const emailExists = await UserModel.emailExists(email.toLowerCase());
    if (emailExists) {
      res.status(409).json({
        success: false,
        error: 'Email already registered',
      });
      return;
    }

    // Hash password
    const password_hash = await hashPassword(password);

    // Create user
    const user = await UserModel.create({
      email: email.toLowerCase(),
      password: '',
      password_hash,
      first_name: sanitizeString(first_name),
      last_name: sanitizeString(last_name),
      phone: phone || undefined,
      user_type,
    });

    // Generate token
    const token = generateToken({
      user_id: user.user_id,
      email: user.email,
      user_type: user.user_type,
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user: {
          user_id: user.user_id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          user_type: user.user_type,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Registration failed',
    });
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password }: LoginInput = req.body;

    // Validation
    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: 'Please provide email and password',
      });
      return;
    }

    // Find user by email
    const user = await UserModel.findByEmail(email.toLowerCase());
    if (!user) {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
      return;
    }

    // Compare password
    const isPasswordValid = await comparePassword(password, user.password_hash);
    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
      return;
    }

    // Generate token
    const token = generateToken({
      user_id: user.user_id,
      email: user.email,
      user_type: user.user_type,
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          user_id: user.user_id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          user_type: user.user_type,
          avatar_url: user.avatar_url,
          email_verified: user.email_verified,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed',
    });
  }
};

/**
 * Get current user profile
 * GET /api/auth/me
 */
export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Not authenticated',
      });
      return;
    }

    const user = await UserModel.findById(req.user.user_id);

    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        user_id: user.user_id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        phone: user.phone,
        user_type: user.user_type,
        avatar_url: user.avatar_url,
        email_verified: user.email_verified,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch profile',
    });
  }
};

/**
 * Update user profile
 * PUT /api/auth/profile
 */
export const updateProfile = async (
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

    const { first_name, last_name, phone, avatar_url } = req.body;

    const updates: any = {};

    if (first_name) updates.first_name = sanitizeString(first_name);
    if (last_name) updates.last_name = sanitizeString(last_name);
    if (phone && isValidPhone(phone)) updates.phone = phone;
    if (avatar_url) updates.avatar_url = avatar_url;

    const updatedUser = await UserModel.update(req.user.user_id, updates);

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user_id: updatedUser.user_id,
        email: updatedUser.email,
        first_name: updatedUser.first_name,
        last_name: updatedUser.last_name,
        phone: updatedUser.phone,
        user_type: updatedUser.user_type,
        avatar_url: updatedUser.avatar_url,
      },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update profile',
    });
  }
};
