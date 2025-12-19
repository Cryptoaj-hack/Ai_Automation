/*
  # Ad Accounts Model

  ## Overview
  Creates the ad_accounts table to store connections to various advertising platforms
  (Meta, Google, Bing, LinkedIn). This is the foundation for multi-platform campaign management.

  ## New Tables
  - `ad_accounts` - Store ad platform account connections
    - `id` (uuid, primary key)
    - `user_id` (uuid, references users)
    - `agency_id` (uuid, references agencies, nullable)
    - `business_id` (uuid, references businesses, nullable)
    - `platform` (enum: META, GOOGLE, BING, LINKEDIN)
    - `account_name` (text, not null)
    - `account_id` (text, not null) - Platform-specific account ID
    - `status` (enum: active, inactive)
    - `metadata` (jsonb) - Store additional platform-specific data
    - `created_at` (timestamptz, default now())
    - `updated_at` (timestamptz, default now())

  ## Security
  - Enable RLS on ad_accounts table
  - Users can view their own ad accounts
  - Agency owners can view accounts linked to their agency
  - Admin can view all accounts

  ## Indexes
  - Index on user_id for fast lookups
  - Index on agency_id for agency queries
  - Index on platform for filtering
  - Composite index on (user_id, platform) for unique constraints
*/

-- Create platform enum
CREATE TYPE ad_platform AS ENUM ('META', 'GOOGLE', 'BING', 'LINKEDIN');

-- Create account status enum
CREATE TYPE ad_account_status AS ENUM ('active', 'inactive', 'pending', 'error');

-- Create ad_accounts table
CREATE TABLE IF NOT EXISTS ad_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  agency_id UUID REFERENCES agencies(id) ON DELETE SET NULL,
  business_id UUID REFERENCES businesses(id) ON DELETE SET NULL,
  platform ad_platform NOT NULL,
  account_name TEXT NOT NULL,
  account_id TEXT NOT NULL,
  status ad_account_status DEFAULT 'active',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, platform, account_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_ad_accounts_user_id ON ad_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_ad_accounts_agency_id ON ad_accounts(agency_id);
CREATE INDEX IF NOT EXISTS idx_ad_accounts_business_id ON ad_accounts(business_id);
CREATE INDEX IF NOT EXISTS idx_ad_accounts_platform ON ad_accounts(platform);
CREATE INDEX IF NOT EXISTS idx_ad_accounts_user_platform ON ad_accounts(user_id, platform);

-- Enable Row Level Security
ALTER TABLE ad_accounts ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can view their own ad accounts
CREATE POLICY "Users can view own ad accounts"
  ON ad_accounts FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policy: Users can create their own ad accounts
CREATE POLICY "Users can create ad accounts"
  ON ad_accounts FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- RLS Policy: Users can update their own ad accounts
CREATE POLICY "Users can update own ad accounts"
  ON ad_accounts FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- RLS Policy: Users can delete their own ad accounts
CREATE POLICY "Users can delete own ad accounts"
  ON ad_accounts FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policy: Agency owners can view accounts linked to their agency
CREATE POLICY "Agency owners can view agency ad accounts"
  ON ad_accounts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM agencies
      WHERE agencies.id = ad_accounts.agency_id
      AND agencies.owner_id = auth.uid()
    )
  );

-- RLS Policy: Admins can view all ad accounts
CREATE POLICY "Admins can view all ad accounts"
  ON ad_accounts FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  );

-- Create trigger for updated_at
CREATE TRIGGER update_ad_accounts_updated_at BEFORE UPDATE ON ad_accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample ad accounts for testing
INSERT INTO ad_accounts (user_id, agency_id, platform, account_name, account_id, status)
VALUES 
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'META', 'Demo Agency Meta Account', 'act_123456789', 'active'),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'GOOGLE', 'Demo Agency Google Ads', '123-456-7890', 'active')
ON CONFLICT (user_id, platform, account_id) DO NOTHING;
