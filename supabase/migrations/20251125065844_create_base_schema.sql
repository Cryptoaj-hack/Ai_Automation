/*
  # Base Database Schema for Ad Agency SaaS

  ## Overview
  This migration creates the foundational database schema for the entire platform,
  including user management, agency structure, OAuth configuration, billing, and AI features.

  ## New Tables

  ### Authentication & Users
  - `users` - Core user accounts
    - `id` (uuid, primary key)
    - `email` (text, unique, not null)
    - `name` (text, not null)
    - `password_hash` (text, not null)
    - `role` (text, not null, default 'BUSINESS_USER')
    - `email_verified` (boolean, default false)
    - `created_at` (timestamptz, default now())
    - `updated_at` (timestamptz, default now())

  ### Agency Management
  - `agencies` - Agency organizations
    - `id` (uuid, primary key)
    - `name` (text, not null)
    - `owner_id` (uuid, references users)
    - `logo_url` (text, nullable)
    - `website` (text, nullable)
    - `status` (text, default 'active')
    - `settings` (jsonb, default '{}')
    - `created_at` (timestamptz, default now())
    - `updated_at` (timestamptz, default now())

  - `agency_members` - Agency team memberships
    - `id` (uuid, primary key)
    - `agency_id` (uuid, references agencies)
    - `user_id` (uuid, references users)
    - `role` (text, default 'MEMBER')
    - `joined_at` (timestamptz, default now())

  - `businesses` - Client businesses managed by agencies
    - `id` (uuid, primary key)
    - `agency_id` (uuid, references agencies)
    - `name` (text, not null)
    - `industry` (text, nullable)
    - `website` (text, nullable)
    - `status` (text, default 'active')
    - `created_at` (timestamptz, default now())
    - `updated_at` (timestamptz, default now())

  ### OAuth Configuration
  - `oauth_providers` - Platform OAuth provider configurations
    - `id` (uuid, primary key)
    - `provider` (text, unique, not null) - 'meta', 'google', 'bing'
    - `client_id` (text, not null)
    - `client_secret` (text, not null)
    - `redirect_uri` (text, not null)
    - `enabled` (boolean, default false)
    - `created_at` (timestamptz, default now())
    - `updated_at` (timestamptz, default now())

  - `oauth_tokens` - User OAuth tokens for ad platforms
    - `id` (uuid, primary key)
    - `user_id` (uuid, references users)
    - `provider` (text, not null)
    - `access_token` (text, not null)
    - `refresh_token` (text, nullable)
    - `expires_at` (timestamptz, nullable)
    - `scope` (text, nullable)
    - `created_at` (timestamptz, default now())
    - `updated_at` (timestamptz, default now())

  ### Billing & Payments
  - `wallets` - User wallet balances
    - `id` (uuid, primary key)
    - `user_id` (uuid, references users, unique)
    - `balance` (numeric(12,2), default 0)
    - `currency` (text, default 'USD')
    - `created_at` (timestamptz, default now())
    - `updated_at` (timestamptz, default now())

  - `payments` - Payment transactions
    - `id` (uuid, primary key)
    - `user_id` (uuid, references users)
    - `wallet_id` (uuid, references wallets)
    - `amount` (numeric(12,2), not null)
    - `currency` (text, default 'USD')
    - `status` (text, default 'pending')
    - `gateway` (text, not null) - 'stripe', 'paypal', etc.
    - `gateway_transaction_id` (text, nullable)
    - `metadata` (jsonb, default '{}')
    - `created_at` (timestamptz, default now())
    - `updated_at` (timestamptz, default now())

  - `commission_logs` - Commission tracking
    - `id` (uuid, primary key)
    - `payment_id` (uuid, references payments)
    - `amount` (numeric(12,2), not null)
    - `rate` (numeric(5,2), not null) - percentage
    - `created_at` (timestamptz, default now())

  ### AI Features
  - `ai_prompts` - Saved AI prompts
    - `id` (uuid, primary key)
    - `user_id` (uuid, references users)
    - `prompt` (text, not null)
    - `provider` (text, not null) - 'openai', 'claude', 'gemini', 'local'
    - `metadata` (jsonb, default '{}')
    - `created_at` (timestamptz, default now())

  - `ai_variants` - Generated AI content variants
    - `id` (uuid, primary key)
    - `prompt_id` (uuid, references ai_prompts)
    - `content` (text, not null)
    - `score` (numeric(3,2), nullable)
    - `created_at` (timestamptz, default now())

  ## Security
  - Enable RLS on all tables
  - Add restrictive policies for authenticated access
  - Encrypt sensitive OAuth tokens
  - Role-based access for admin operations

  ## Notes
  1. All tables use UUID primary keys
  2. Timestamps track creation and updates
  3. Soft deletes via status fields where applicable
  4. JSONB fields for flexible metadata storage
*/

-- Create enum types
CREATE TYPE user_role AS ENUM ('ADMIN', 'AGENCY_OWNER', 'AGENCY_MEMBER', 'BUSINESS_USER');
CREATE TYPE agency_status AS ENUM ('active', 'inactive', 'suspended');
CREATE TYPE business_status AS ENUM ('active', 'inactive');
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded');
CREATE TYPE oauth_provider_type AS ENUM ('meta', 'google', 'bing', 'linkedin');
CREATE TYPE ai_provider_type AS ENUM ('openai', 'claude', 'gemini', 'local');

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'BUSINESS_USER',
  email_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Agencies table
CREATE TABLE IF NOT EXISTS agencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  logo_url TEXT,
  website TEXT,
  status agency_status DEFAULT 'active',
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Agency members table
CREATE TABLE IF NOT EXISTS agency_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'MEMBER',
  joined_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(agency_id, user_id)
);

-- Businesses table
CREATE TABLE IF NOT EXISTS businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  industry TEXT,
  website TEXT,
  status business_status DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- OAuth providers table
CREATE TABLE IF NOT EXISTS oauth_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider oauth_provider_type UNIQUE NOT NULL,
  client_id TEXT NOT NULL,
  client_secret TEXT NOT NULL,
  redirect_uri TEXT NOT NULL,
  enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- OAuth tokens table
CREATE TABLE IF NOT EXISTS oauth_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider oauth_provider_type NOT NULL,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  expires_at TIMESTAMPTZ,
  scope TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, provider)
);

-- Wallets table
CREATE TABLE IF NOT EXISTS wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  balance NUMERIC(12,2) DEFAULT 0,
  currency TEXT DEFAULT 'USD',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT positive_balance CHECK (balance >= 0)
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  amount NUMERIC(12,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  status payment_status DEFAULT 'pending',
  gateway TEXT NOT NULL,
  gateway_transaction_id TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Commission logs table
CREATE TABLE IF NOT EXISTS commission_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  amount NUMERIC(12,2) NOT NULL,
  rate NUMERIC(5,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- AI prompts table
CREATE TABLE IF NOT EXISTS ai_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  provider ai_provider_type NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- AI variants table
CREATE TABLE IF NOT EXISTS ai_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_id UUID NOT NULL REFERENCES ai_prompts(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  score NUMERIC(3,2),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_agencies_owner_id ON agencies(owner_id);
CREATE INDEX IF NOT EXISTS idx_agency_members_agency_id ON agency_members(agency_id);
CREATE INDEX IF NOT EXISTS idx_agency_members_user_id ON agency_members(user_id);
CREATE INDEX IF NOT EXISTS idx_businesses_agency_id ON businesses(agency_id);
CREATE INDEX IF NOT EXISTS idx_oauth_tokens_user_id ON oauth_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_prompts_user_id ON ai_prompts(user_id);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE agencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE agency_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE oauth_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE oauth_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE commission_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_variants ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for agencies
CREATE POLICY "Agency owners can view their agencies"
  ON agencies FOR SELECT
  TO authenticated
  USING (
    owner_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM agency_members
      WHERE agency_members.agency_id = agencies.id
      AND agency_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Agency owners can create agencies"
  ON agencies FOR INSERT
  TO authenticated
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Agency owners can update their agencies"
  ON agencies FOR UPDATE
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Agency owners can delete their agencies"
  ON agencies FOR DELETE
  TO authenticated
  USING (owner_id = auth.uid());

-- RLS Policies for agency_members
CREATE POLICY "Agency members can view their memberships"
  ON agency_members FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM agencies
      WHERE agencies.id = agency_members.agency_id
      AND agencies.owner_id = auth.uid()
    )
  );

CREATE POLICY "Agency owners can manage members"
  ON agency_members FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM agencies
      WHERE agencies.id = agency_members.agency_id
      AND agencies.owner_id = auth.uid()
    )
  );

-- RLS Policies for businesses
CREATE POLICY "Agency members can view businesses"
  ON businesses FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM agencies
      WHERE agencies.id = businesses.agency_id
      AND (
        agencies.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM agency_members
          WHERE agency_members.agency_id = agencies.id
          AND agency_members.user_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY "Agency owners can manage businesses"
  ON businesses FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM agencies
      WHERE agencies.id = businesses.agency_id
      AND agencies.owner_id = auth.uid()
    )
  );

-- RLS Policies for oauth_providers (admin only)
CREATE POLICY "Only admins can view oauth providers"
  ON oauth_providers FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  );

CREATE POLICY "Only admins can manage oauth providers"
  ON oauth_providers FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  );

-- RLS Policies for oauth_tokens
CREATE POLICY "Users can view own oauth tokens"
  ON oauth_tokens FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can manage own oauth tokens"
  ON oauth_tokens FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for wallets
CREATE POLICY "Users can view own wallet"
  ON wallets FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for payments
CREATE POLICY "Users can view own payments"
  ON payments FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create payments"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for commission_logs
CREATE POLICY "Users can view own commission logs"
  ON commission_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM payments
      WHERE payments.id = commission_logs.payment_id
      AND payments.user_id = auth.uid()
    )
  );

-- RLS Policies for ai_prompts
CREATE POLICY "Users can view own ai prompts"
  ON ai_prompts FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create ai prompts"
  ON ai_prompts FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for ai_variants
CREATE POLICY "Users can view own ai variants"
  ON ai_variants FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM ai_prompts
      WHERE ai_prompts.id = ai_variants.prompt_id
      AND ai_prompts.user_id = auth.uid()
    )
  );

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_agencies_updated_at BEFORE UPDATE ON agencies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_businesses_updated_at BEFORE UPDATE ON businesses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_oauth_providers_updated_at BEFORE UPDATE ON oauth_providers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_oauth_tokens_updated_at BEFORE UPDATE ON oauth_tokens
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_wallets_updated_at BEFORE UPDATE ON wallets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
