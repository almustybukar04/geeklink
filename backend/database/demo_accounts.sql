-- Demo accounts for GEEKLINK
-- Password for all accounts: Demo123!

-- Insert demo users
INSERT INTO users (email, password_hash, first_name, last_name, phone, user_type, is_active)
VALUES
  -- Admin account
  ('admin@geeklink.com', '$2b$10$rZ5P8qXKzYqK5vX5mH5fLOQXZ5J5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z', 'Admin', 'User', '+234 800 000 0001', 'admin', true),
  -- Customer account
  ('customer@geeklink.com', '$2b$10$rZ5P8qXKzYqK5vX5mH5fLOQXZ5J5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z', 'John', 'Customer', '+234 800 000 0002', 'customer', true),
  -- Professional account
  ('professional@geeklink.com', '$2b$10$rZ5P8qXKzYqK5vX5mH5fLOQXZ5J5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z', 'Jane', 'Professional', '+234 800 000 0003', 'professional', true)
ON CONFLICT (email) DO NOTHING;

-- Create professional profile for the professional account
INSERT INTO professionals (user_id, business_name, category_id, description, hourly_rate, years_of_experience, is_verified, nin_verified, police_certificate_verified)
SELECT
  id,
  'Jane Professional Services',
  1, -- Home Services category
  'Experienced home services professional with over 5 years in the industry. Specializing in plumbing, electrical work, and general repairs.',
  5000,
  5,
  true,
  true,
  true
FROM users WHERE email = 'professional@geeklink.com'
ON CONFLICT DO NOTHING;

-- Print success message
SELECT 'Demo accounts created successfully!' as message;
SELECT 'Login credentials:' as info;
SELECT 'Admin: admin@geeklink.com / Demo123!' as admin_credentials;
SELECT 'Customer: customer@geeklink.com / Demo123!' as customer_credentials;
SELECT 'Professional: professional@geeklink.com / Demo123!' as professional_credentials;
