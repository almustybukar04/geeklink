import { Request } from 'express';

// User types
export type UserType = 'customer' | 'professional' | 'admin';

export interface IUser {
  user_id: number;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  phone?: string;
  user_type: UserType;
  avatar_url?: string;
  email_verified: boolean;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
}

export interface IUserPayload {
  user_id: number;
  email: string;
  user_type: UserType;
}

export interface AuthRequest extends Request {
  user?: IUserPayload;
}

// Registration/Login types
export interface RegisterInput {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
  user_type: UserType;
}

export interface LoginInput {
  email: string;
  password: string;
}

// Professional types
export interface IProfessional {
  professional_id: number;
  user_id: number;
  business_name?: string;
  bio?: string;
  years_of_experience?: number;
  hourly_rate?: number;
  is_verified: boolean;
  verification_documents?: any;
  availability_schedule?: any;
  skills?: any;
  service_areas?: any;
  average_rating: number;
  total_reviews: number;
  total_jobs_completed: number;
  created_at: Date;
  updated_at: Date;
}

// Service types
export interface IService {
  service_id: number;
  professional_id: number;
  title: string;
  description: string;
  category_id?: number;
  price_type: 'fixed' | 'hourly' | 'custom';
  base_price?: number;
  duration_minutes?: number;
  is_active: boolean;
  tags?: any;
  images?: any;
  metadata?: any;
  created_at: Date;
  updated_at: Date;
}

// Booking types
export type BookingStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'disputed';

export interface IBooking {
  booking_id: number;
  customer_id: number;
  professional_id: number;
  service_id: number;
  booking_date: Date;
  start_time: Date;
  end_time: Date;
  status: BookingStatus;
  total_amount: number;
  special_instructions?: string;
  location_type?: 'in_person' | 'remote' | 'hybrid';
  location_details?: any;
  cancellation_reason?: string;
  cancelled_by?: number;
  cancelled_at?: Date;
  created_at: Date;
  updated_at: Date;
}

// Review types
export interface IReview {
  review_id: number;
  booking_id: number;
  reviewer_id: number;
  reviewee_id: number;
  rating: number;
  title?: string;
  comment?: string;
  response?: string;
  response_date?: Date;
  helpful_count: number;
  is_verified: boolean;
  is_flagged: boolean;
  created_at: Date;
  updated_at: Date;
}

// Payment types
export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';

export interface IPayment {
  payment_id: number;
  booking_id: number;
  payer_id: number;
  payee_id: number;
  amount: number;
  currency: string;
  payment_method?: string;
  payment_provider?: string;
  transaction_id?: string;
  status: PaymentStatus;
  platform_fee?: number;
  professional_payout?: number;
  refund_amount?: number;
  refund_reason?: string;
  metadata?: any;
  created_at: Date;
  updated_at: Date;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
