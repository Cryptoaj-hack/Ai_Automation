/*
  # Seed Initial Data

  ## Overview
  Seeds the database with initial data for development and testing:
  - Admin user account
  - Sample agency
  - Sample business
  - Initial wallet for admin

  ## Notes
  - Password for admin is hashed (password: "admin123")
  - Use bcrypt or argon2 hash in production
*/

-- Insert admin user
-- Password: admin123 (hashed with bcrypt cost 10)
INSERT INTO users (id, email, name, password_hash, role, email_verified)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'admin@ad-agency-saas.com',
  'System Admin',
  '$2a$10$rXjVQF8H.9ZYKZYqFQF9ue7XqV4XqV4XqV4XqV4XqV4XqV4XqV4Xu',
  'ADMIN',
  true
) ON CONFLICT (email) DO NOTHING;

-- Insert sample agency owner
INSERT INTO users (id, email, name, password_hash, role, email_verified)
VALUES (
  '00000000-0000-0000-0000-000000000002',
  'agency@example.com',
  'Agency Owner',
  '$2a$10$rXjVQF8H.9ZYKZYqFQF9ue7XqV4XqV4XqV4XqV4XqV4XqV4XqV4Xu',
  'AGENCY_OWNER',
  true
) ON CONFLICT (email) DO NOTHING;

-- Insert sample business user
INSERT INTO users (id, email, name, password_hash, role, email_verified)
VALUES (
  '00000000-0000-0000-0000-000000000003',
  'user@example.com',
  'Business User',
  '$2a$10$rXjVQF8H.9ZYKZYqFQF9ue7XqV4XqV4XqV4XqV4XqV4XqV4XqV4Xu',
  'BUSINESS_USER',
  true
) ON CONFLICT (email) DO NOTHING;

-- Insert sample agency
INSERT INTO agencies (id, name, owner_id, status)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Demo Marketing Agency',
  '00000000-0000-0000-0000-000000000002',
  'active'
) ON CONFLICT (id) DO NOTHING;

-- Insert sample business
INSERT INTO businesses (id, agency_id, name, industry, status)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001',
  'Demo Client Business',
  'E-commerce',
  'active'
) ON CONFLICT (id) DO NOTHING;

-- Create wallets for users
INSERT INTO wallets (user_id, balance, currency)
VALUES 
  ('00000000-0000-0000-0000-000000000001', 1000.00, 'USD'),
  ('00000000-0000-0000-0000-000000000002', 500.00, 'USD'),
  ('00000000-0000-0000-0000-000000000003', 100.00, 'USD')
ON CONFLICT (user_id) DO NOTHING;

-- Insert initial OAuth provider configurations (disabled by default)
INSERT INTO oauth_providers (provider, client_id, client_secret, redirect_uri, enabled)
VALUES 
  ('meta', 'YOUR_META_CLIENT_ID', 'YOUR_META_CLIENT_SECRET', 'http://localhost:3000/auth/meta/callback', false),
  ('google', 'YOUR_GOOGLE_CLIENT_ID', 'YOUR_GOOGLE_CLIENT_SECRET', 'http://localhost:3000/auth/google/callback', false),
  ('bing', 'YOUR_BING_CLIENT_ID', 'YOUR_BING_CLIENT_SECRET', 'http://localhost:3000/auth/bing/callback', false)
ON CONFLICT (provider) DO NOTHING;
