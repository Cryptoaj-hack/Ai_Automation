/*
  # Campaign Models

  ## Overview
  Creates campaign-related tables for multi-platform campaign management.
  Includes the main campaigns table and platform campaign mapping.

  ## New Tables

  ### campaigns
  Stores unified campaign data across all platforms
  - `id` (uuid, primary key)
  - `user_id` (uuid, references users)
  - `business_id` (uuid, references businesses, nullable)
  - `ad_account_id` (uuid, references ad_accounts)
  - `platform` (enum: META, GOOGLE, BING, LINKEDIN)
  - `campaign_name` (text, not null)
  - `objective` (text) - Campaign objective/goal
  - `budget` (numeric) - Daily or total budget
  - `budget_type` (enum: daily, lifetime)
  - `start_date` (timestamptz)
  - `end_date` (timestamptz, nullable)
  - `status` (enum: draft, pending, published, paused, completed, error)
  - `canonical_payload` (jsonb) - Unified campaign data
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())

  ### platform_campaign_maps
  Maps internal campaigns to platform-specific campaign IDs
  - `id` (uuid, primary key)
  - `campaign_id` (uuid, references campaigns)
  - `platform` (enum: META, GOOGLE, BING, LINKEDIN)
  - `platform_campaign_id` (text, not null) - ID from ad platform
  - `status` (text) - Platform-specific status
  - `response_payload` (jsonb) - Full response from platform API
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())

  ## Security
  - Enable RLS on both tables
  - Users can manage their own campaigns
  - Agency owners can manage campaigns for their agencies
  - Admins can view/manage all campaigns
*/

-- Create campaign status enum
CREATE TYPE campaign_status AS ENUM ('draft', 'pending', 'published', 'paused', 'completed', 'error');

-- Create budget type enum
CREATE TYPE budget_type AS ENUM ('daily', 'lifetime');

-- Create campaigns table
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  business_id UUID REFERENCES businesses(id) ON DELETE SET NULL,
  ad_account_id UUID NOT NULL REFERENCES ad_accounts(id) ON DELETE CASCADE,
  platform ad_platform NOT NULL,
  campaign_name TEXT NOT NULL,
  objective TEXT,
  budget NUMERIC(12, 2),
  budget_type budget_type DEFAULT 'daily',
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  status campaign_status DEFAULT 'draft',
  canonical_payload JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create platform_campaign_maps table
CREATE TABLE IF NOT EXISTS platform_campaign_maps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  platform ad_platform NOT NULL,
  platform_campaign_id TEXT NOT NULL,
  status TEXT,
  response_payload JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(campaign_id, platform)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_campaigns_user_id ON campaigns(user_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_business_id ON campaigns(business_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_ad_account_id ON campaigns(ad_account_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_platform ON campaigns(platform);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_campaign_maps_campaign_id ON platform_campaign_maps(campaign_id);

-- Enable Row Level Security
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_campaign_maps ENABLE ROW LEVEL SECURITY;

-- RLS Policies for campaigns
CREATE POLICY "Users can view own campaigns"
  ON campaigns FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create campaigns"
  ON campaigns FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own campaigns"
  ON campaigns FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own campaigns"
  ON campaigns FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Agency owners can view agency campaigns"
  ON campaigns FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses b
      JOIN agencies a ON b.agency_id = a.id
      WHERE b.id = campaigns.business_id
      AND a.owner_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage all campaigns"
  ON campaigns FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  );

-- RLS Policies for platform_campaign_maps
CREATE POLICY "Users can view own campaign maps"
  ON platform_campaign_maps FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM campaigns
      WHERE campaigns.id = platform_campaign_maps.campaign_id
      AND campaigns.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create campaign maps"
  ON platform_campaign_maps FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM campaigns
      WHERE campaigns.id = platform_campaign_maps.campaign_id
      AND campaigns.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage all campaign maps"
  ON platform_campaign_maps FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  );

-- Create triggers for updated_at
CREATE TRIGGER update_campaigns_updated_at BEFORE UPDATE ON campaigns
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_platform_campaign_maps_updated_at BEFORE UPDATE ON platform_campaign_maps
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample campaigns for testing
INSERT INTO campaigns (
  user_id,
  business_id,
  ad_account_id,
  platform,
  campaign_name,
  objective,
  budget,
  budget_type,
  status,
  canonical_payload
)
SELECT
  '00000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000001',
  aa.id,
  'META',
  'Demo Campaign - Brand Awareness',
  'BRAND_AWARENESS',
  100.00,
  'daily',
  'draft',
  '{"target_audience": {"age_min": 25, "age_max": 45}, "placements": ["facebook", "instagram"]}'::jsonb
FROM ad_accounts aa
WHERE aa.platform = 'META'
LIMIT 1
ON CONFLICT DO NOTHING;
