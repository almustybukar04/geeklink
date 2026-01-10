-- GEEKLINK Database Schema
-- Version: 1.0.0
-- Description: Initial database schema for professional services marketplace

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE users (
    user_id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('customer', 'professional', 'admin')),
    avatar_url VARCHAR(500),
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_type ON users(user_type);
CREATE INDEX idx_users_deleted ON users(deleted_at) WHERE deleted_at IS NULL;

-- ============================================
-- CATEGORIES TABLE
-- ============================================
CREATE TABLE categories (
    category_id BIGSERIAL PRIMARY KEY,
    parent_category_id BIGINT REFERENCES categories(category_id),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon_url VARCHAR(500),
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_categories_parent ON categories(parent_category_id);
CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_active ON categories(is_active) WHERE is_active = TRUE;

-- ============================================
-- PROFESSIONALS TABLE
-- ============================================
CREATE TABLE professionals (
    professional_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    business_name VARCHAR(255),
    bio TEXT,
    years_of_experience INTEGER,
    hourly_rate DECIMAL(10, 2),
    is_verified BOOLEAN DEFAULT FALSE,
    verification_documents JSONB,
    availability_schedule JSONB,
    skills JSONB,
    service_areas JSONB,
    average_rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INTEGER DEFAULT 0,
    total_jobs_completed INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT rating_range CHECK (average_rating >= 0 AND average_rating <= 5.00)
);

CREATE INDEX idx_professionals_user ON professionals(user_id);
CREATE INDEX idx_professionals_verified ON professionals(is_verified);
CREATE INDEX idx_professionals_rating ON professionals(average_rating DESC);
CREATE INDEX idx_professionals_skills ON professionals USING GIN (skills);

-- ============================================
-- SERVICES TABLE
-- ============================================
CREATE TABLE services (
    service_id BIGSERIAL PRIMARY KEY,
    professional_id BIGINT NOT NULL REFERENCES professionals(professional_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category_id BIGINT REFERENCES categories(category_id),
    price_type VARCHAR(20) CHECK (price_type IN ('fixed', 'hourly', 'custom')),
    base_price DECIMAL(10, 2),
    duration_minutes INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    tags JSONB,
    images JSONB,
    metadata JSONB,
    search_vector tsvector,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_services_professional ON services(professional_id);
CREATE INDEX idx_services_category ON services(category_id);
CREATE INDEX idx_services_active ON services(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_services_category_active ON services(category_id, is_active);
CREATE INDEX idx_services_search ON services USING GIN (search_vector);

-- Full-text search trigger
CREATE OR REPLACE FUNCTION services_search_vector_update() RETURNS trigger AS $$
BEGIN
    NEW.search_vector :=
        setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(NEW.tags::text, '')), 'C');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tsvector_update BEFORE INSERT OR UPDATE ON services
    FOR EACH ROW EXECUTE FUNCTION services_search_vector_update();

-- ============================================
-- BOOKINGS TABLE
-- ============================================
CREATE TABLE bookings (
    booking_id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES users(user_id),
    professional_id BIGINT NOT NULL REFERENCES professionals(professional_id),
    service_id BIGINT NOT NULL REFERENCES services(service_id),
    booking_date TIMESTAMP WITH TIME ZONE NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'disputed')),
    total_amount DECIMAL(10, 2) NOT NULL,
    special_instructions TEXT,
    location_type VARCHAR(20) CHECK (location_type IN ('in_person', 'remote', 'hybrid')),
    location_details JSONB,
    cancellation_reason TEXT,
    cancelled_by BIGINT REFERENCES users(user_id),
    cancelled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_bookings_customer ON bookings(customer_id);
CREATE INDEX idx_bookings_professional ON bookings(professional_id);
CREATE INDEX idx_bookings_service ON bookings(service_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_date ON bookings(booking_date);
CREATE INDEX idx_bookings_prof_status_date ON bookings(professional_id, status, booking_date);

-- ============================================
-- REVIEWS TABLE
-- ============================================
CREATE TABLE reviews (
    review_id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL UNIQUE REFERENCES bookings(booking_id),
    reviewer_id BIGINT NOT NULL REFERENCES users(user_id),
    reviewee_id BIGINT NOT NULL REFERENCES users(user_id),
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(255),
    comment TEXT,
    response TEXT,
    response_date TIMESTAMP WITH TIME ZONE,
    helpful_count INTEGER DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    is_flagged BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT different_users CHECK (reviewer_id != reviewee_id)
);

CREATE INDEX idx_reviews_booking ON reviews(booking_id);
CREATE INDEX idx_reviews_reviewer ON reviews(reviewer_id);
CREATE INDEX idx_reviews_reviewee ON reviews(reviewee_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_created ON reviews(created_at DESC);
CREATE INDEX idx_reviews_reviewee_rating ON reviews(reviewee_id, rating, created_at DESC);

-- ============================================
-- PAYMENTS TABLE
-- ============================================
CREATE TABLE payments (
    payment_id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL REFERENCES bookings(booking_id),
    payer_id BIGINT NOT NULL REFERENCES users(user_id),
    payee_id BIGINT NOT NULL REFERENCES users(user_id),
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method VARCHAR(50),
    payment_provider VARCHAR(50),
    transaction_id VARCHAR(255),
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),
    platform_fee DECIMAL(10, 2),
    professional_payout DECIMAL(10, 2),
    refund_amount DECIMAL(10, 2),
    refund_reason TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payments_booking ON payments(booking_id);
CREATE INDEX idx_payments_payer ON payments(payer_id);
CREATE INDEX idx_payments_payee ON payments(payee_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_created ON payments(created_at DESC);

-- ============================================
-- FILES TABLE (for documents and images)
-- ============================================
CREATE TABLE files (
    file_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    mime_type VARCHAR(100),
    file_size_bytes BIGINT,
    s3_bucket VARCHAR(100),
    s3_key VARCHAR(500) NOT NULL,
    s3_version_id VARCHAR(100),
    cdn_url VARCHAR(500),
    is_public BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE,
    metadata JSONB,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT valid_file_type CHECK (file_type IN ('profile_picture', 'verification_doc', 'service_image', 'booking_attachment')),
    CONSTRAINT max_file_size CHECK (
        (file_type = 'profile_picture' AND file_size_bytes <= 5242880) OR
        (file_type = 'verification_doc' AND file_size_bytes <= 10485760) OR
        (file_type = 'service_image' AND file_size_bytes <= 5242880) OR
        (file_type = 'booking_attachment' AND file_size_bytes <= 20971520)
    )
);

CREATE INDEX idx_files_user ON files(user_id);
CREATE INDEX idx_files_type ON files(file_type);
CREATE INDEX idx_files_s3_key ON files(s3_key);

-- ============================================
-- AUDIT LOGS TABLE
-- ============================================
CREATE TABLE audit_logs (
    log_id BIGSERIAL PRIMARY KEY,
    table_name VARCHAR(100) NOT NULL,
    record_id BIGINT NOT NULL,
    action VARCHAR(20) NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
    user_id BIGINT REFERENCES users(user_id),
    user_ip_address INET,
    user_agent TEXT,
    old_data JSONB,
    new_data JSONB,
    changed_fields JSONB,
    session_id VARCHAR(255),
    request_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_table_record ON audit_logs(table_name, record_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);

-- ============================================
-- REVIEW VOTES TABLE
-- ============================================
CREATE TABLE review_votes (
    review_id BIGINT REFERENCES reviews(review_id),
    user_id BIGINT REFERENCES users(user_id),
    is_helpful BOOLEAN NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (review_id, user_id)
);

-- ============================================
-- ROLES TABLE
-- ============================================
CREATE TABLE roles (
    role_id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    permissions JSONB NOT NULL
);

CREATE TABLE user_roles (
    user_id BIGINT REFERENCES users(user_id),
    role_id INTEGER REFERENCES roles(role_id),
    PRIMARY KEY (user_id, role_id)
);

-- Insert default roles
INSERT INTO roles (name, permissions) VALUES
('customer', '{"bookings": ["create", "read"], "reviews": ["create", "read", "update"]}'),
('professional', '{"bookings": ["read", "update"], "services": ["create", "read", "update", "delete"]}'),
('admin', '{"*": ["*"]}');

-- ============================================
-- TRIGGERS
-- ============================================

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_professionals_updated_at BEFORE UPDATE ON professionals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON services
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Update professional rating on new review
CREATE OR REPLACE FUNCTION update_professional_rating() RETURNS trigger AS $$
BEGIN
    UPDATE professionals
    SET
        average_rating = (
            SELECT ROUND(AVG(rating)::numeric, 2)
            FROM reviews
            WHERE reviewee_id = NEW.reviewee_id
        ),
        total_reviews = (
            SELECT COUNT(*)
            FROM reviews
            WHERE reviewee_id = NEW.reviewee_id
        )
    WHERE user_id = NEW.reviewee_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER review_rating_update
AFTER INSERT OR UPDATE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_professional_rating();

-- Update helpful count on review votes
CREATE OR REPLACE FUNCTION update_review_helpful_count() RETURNS trigger AS $$
BEGIN
    UPDATE reviews
    SET helpful_count = (
        SELECT COUNT(*)
        FROM review_votes
        WHERE review_id = NEW.review_id AND is_helpful = TRUE
    )
    WHERE review_id = NEW.review_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER review_vote_helpful_count
AFTER INSERT OR UPDATE ON review_votes
    FOR EACH ROW EXECUTE FUNCTION update_review_helpful_count();

-- ============================================
-- INITIAL DATA
-- ============================================

-- Insert sample categories
INSERT INTO categories (name, slug, description, sort_order) VALUES
('Home Services', 'home-services', 'Professional home maintenance and repair services', 1),
('Personal Care', 'personal-care', 'Beauty, wellness, and personal grooming services', 2),
('Health & Fitness', 'health-fitness', 'Healthcare, fitness training, and wellness services', 3),
('Professional Services', 'professional-services', 'Business, consulting, and professional expertise', 4),
('Education & Training', 'education-training', 'Tutoring, coaching, and skill development', 5);

-- Insert subcategories
INSERT INTO categories (parent_category_id, name, slug, description, sort_order) VALUES
(1, 'Plumbing', 'plumbing', 'Licensed plumbing services and repairs', 1),
(1, 'Electrical', 'electrical', 'Certified electrical work and installations', 2),
(1, 'Cleaning', 'cleaning', 'Professional cleaning services', 3),
(2, 'Hair Styling', 'hair-styling', 'Professional hairstyling and coloring', 1),
(2, 'Massage Therapy', 'massage-therapy', 'Licensed massage and bodywork', 2),
(3, 'Personal Training', 'personal-training', 'Certified fitness training', 1),
(3, 'Nutrition Consulting', 'nutrition-consulting', 'Professional nutrition guidance', 2),
(4, 'Legal Services', 'legal-services', 'Licensed legal consultation', 1),
(4, 'Accounting', 'accounting', 'Professional accounting services', 2),
(5, 'Tutoring', 'tutoring', 'Academic tutoring and test prep', 1);

COMMENT ON TABLE users IS 'Main users table for all platform users (customers, professionals, admins)';
COMMENT ON TABLE professionals IS 'Extended profile information for service providers';
COMMENT ON TABLE services IS 'Service listings offered by professionals';
COMMENT ON TABLE bookings IS 'Service booking transactions between customers and professionals';
COMMENT ON TABLE reviews IS 'Customer reviews and ratings for completed services';
COMMENT ON TABLE payments IS 'Payment transaction records and history';
COMMENT ON TABLE files IS 'File storage metadata for uploads (images, documents)';
COMMENT ON TABLE audit_logs IS 'Comprehensive audit trail for compliance and debugging';
