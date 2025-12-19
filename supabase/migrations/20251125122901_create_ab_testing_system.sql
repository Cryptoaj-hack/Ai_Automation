/*
  # A/B Testing System

  1. New Tables
    - `ab_tests`
      - `id` (uuid, primary key)
      - `workspace_id` (uuid, references workspaces)
      - `campaign_id` (uuid, references campaigns)
      - `test_name` (text)
      - `test_type` (text) - COPY, CREATIVE, AUDIENCE, COMBINED
      - `status` (text) - ACTIVE, COMPLETED, PAUSED
      - `start_date` (timestamptz)
      - `end_date` (timestamptz)
      - `winner_variant_id` (uuid, nullable)
      - `selection_criteria` (text) - CTR, ROAS, CPC
      - `confidence_level` (numeric)
      - `created_by` (uuid)
      - `created_at`, `updated_at`

    - `ab_test_variants`
      - `id` (uuid, primary key)
      - `ab_test_id` (uuid, references ab_tests)
      - `variant_name` (text) - A, B, C, etc.
      - `is_control` (boolean)
      - `budget_split` (numeric) - percentage 0-100
      - `config` (jsonb) - variant configuration
      - `platform_campaign_id` (text) - external platform ID
      - `status` (text) - ACTIVE, PAUSED, WINNER, LOSER
      - `created_at`, `updated_at`

    - `ab_test_metrics`
      - `id` (uuid, primary key)
      - `variant_id` (uuid, references ab_test_variants)
      - `date` (date)
      - `impressions` (bigint)
      - `clicks` (bigint)
      - `conversions` (bigint)
      - `spend` (numeric)
      - `revenue` (numeric)
      - `ctr` (numeric)
      - `cpc` (numeric)
      - `roas` (numeric)
      - `created_at`, `updated_at`

  2. Security
    - Enable RLS on all tables
    - Users can view tests in their workspaces
    - Only managers and above can create/modify tests

  3. Indexes
    - Index on campaign_id for fast lookups
    - Index on variant_id for metrics queries
    - Index on date for time-series queries
*/

-- Create ab_tests table
CREATE TABLE IF NOT EXISTS ab_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  test_name TEXT NOT NULL,
  test_type TEXT NOT NULL CHECK (test_type IN ('COPY', 'CREATIVE', 'AUDIENCE', 'COMBINED')),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED', 'PAUSED')),
  start_date TIMESTAMPTZ DEFAULT now(),
  end_date TIMESTAMPTZ,
  winner_variant_id UUID,
  selection_criteria TEXT DEFAULT 'CTR' CHECK (selection_criteria IN ('CTR', 'ROAS', 'CPC', 'CONVERSIONS')),
  confidence_level NUMERIC DEFAULT 0.0,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ab_tests_workspace ON ab_tests(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ab_tests_campaign ON ab_tests(campaign_id);
CREATE INDEX IF NOT EXISTS idx_ab_tests_status ON ab_tests(status);

-- Create ab_test_variants table
CREATE TABLE IF NOT EXISTS ab_test_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ab_test_id UUID NOT NULL REFERENCES ab_tests(id) ON DELETE CASCADE,
  variant_name TEXT NOT NULL,
  is_control BOOLEAN DEFAULT false,
  budget_split NUMERIC NOT NULL CHECK (budget_split >= 0 AND budget_split <= 100),
  config JSONB DEFAULT '{}'::jsonb,
  platform_campaign_id TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAUSED', 'WINNER', 'LOSER')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(ab_test_id, variant_name)
);

CREATE INDEX IF NOT EXISTS idx_ab_variants_test ON ab_test_variants(ab_test_id);
CREATE INDEX IF NOT EXISTS idx_ab_variants_status ON ab_test_variants(status);

-- Create ab_test_metrics table
CREATE TABLE IF NOT EXISTS ab_test_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL REFERENCES ab_test_variants(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  impressions BIGINT DEFAULT 0,
  clicks BIGINT DEFAULT 0,
  conversions BIGINT DEFAULT 0,
  spend NUMERIC DEFAULT 0,
  revenue NUMERIC DEFAULT 0,
  ctr NUMERIC DEFAULT 0,
  cpc NUMERIC DEFAULT 0,
  roas NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(variant_id, date)
);

CREATE INDEX IF NOT EXISTS idx_ab_metrics_variant ON ab_test_metrics(variant_id);
CREATE INDEX IF NOT EXISTS idx_ab_metrics_date ON ab_test_metrics(date);

-- Enable RLS
ALTER TABLE ab_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE ab_test_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE ab_test_metrics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for ab_tests
CREATE POLICY "Users can view tests in their workspaces"
  ON ab_tests FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = ab_tests.workspace_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Managers can create tests"
  ON ab_tests FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = ab_tests.workspace_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('OWNER', 'ADMIN', 'MANAGER')
    )
  );

CREATE POLICY "Managers can update tests"
  ON ab_tests FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = ab_tests.workspace_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('OWNER', 'ADMIN', 'MANAGER')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = ab_tests.workspace_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('OWNER', 'ADMIN', 'MANAGER')
    )
  );

-- RLS Policies for ab_test_variants
CREATE POLICY "Users can view variants in their workspaces"
  ON ab_test_variants FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM ab_tests
      JOIN workspace_members ON workspace_members.workspace_id = ab_tests.workspace_id
      WHERE ab_tests.id = ab_test_variants.ab_test_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Managers can manage variants"
  ON ab_test_variants FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM ab_tests
      JOIN workspace_members ON workspace_members.workspace_id = ab_tests.workspace_id
      WHERE ab_tests.id = ab_test_variants.ab_test_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('OWNER', 'ADMIN', 'MANAGER')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM ab_tests
      JOIN workspace_members ON workspace_members.workspace_id = ab_tests.workspace_id
      WHERE ab_tests.id = ab_test_variants.ab_test_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('OWNER', 'ADMIN', 'MANAGER')
    )
  );

-- RLS Policies for ab_test_metrics
CREATE POLICY "Users can view metrics in their workspaces"
  ON ab_test_metrics FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM ab_test_variants
      JOIN ab_tests ON ab_tests.id = ab_test_variants.ab_test_id
      JOIN workspace_members ON workspace_members.workspace_id = ab_tests.workspace_id
      WHERE ab_test_variants.id = ab_test_metrics.variant_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "System can insert metrics"
  ON ab_test_metrics FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "System can update metrics"
  ON ab_test_metrics FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Add triggers for updated_at
CREATE TRIGGER update_ab_tests_updated_at
  BEFORE UPDATE ON ab_tests
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ab_test_variants_updated_at
  BEFORE UPDATE ON ab_test_variants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ab_test_metrics_updated_at
  BEFORE UPDATE ON ab_test_metrics
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
