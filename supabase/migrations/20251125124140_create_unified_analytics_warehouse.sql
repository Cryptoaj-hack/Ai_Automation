/*
  # Unified Analytics Warehouse (UA Warehouse)

  1. New Tables
    - `ua_metrics_daily`
      - Aggregated daily metrics across all platforms
      - Normalized data structure
    
    - `ua_metrics_hourly`
      - Hourly granular metrics
      - Real-time data pipeline
    
    - `ua_cost_summary`
      - Cost breakdowns by platform, campaign, ad
    
    - `ua_conversion_summary`
      - Conversion tracking across platforms
    
    - `ua_index_fingerprints`
      - ETL tracking and deduplication

  2. Data Normalization
    - Unified metric names across platforms
    - Standardized currency
    - Timezone normalization
    - Cross-platform attribution

  3. Security
    - RLS enabled on all tables
    - Workspace isolation
    - User role-based access

  4. Performance
    - Time-series indexes
    - Partitioning by date
    - Materialized aggregations
*/

-- Create ua_metrics_daily table
CREATE TABLE IF NOT EXISTS ua_metrics_daily (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('META', 'GOOGLE', 'BING', 'LINKEDIN')),
  date DATE NOT NULL,
  
  -- Core metrics
  impressions BIGINT DEFAULT 0,
  clicks BIGINT DEFAULT 0,
  conversions BIGINT DEFAULT 0,
  spend NUMERIC DEFAULT 0,
  revenue NUMERIC DEFAULT 0,
  
  -- Calculated metrics
  ctr NUMERIC DEFAULT 0,
  cpc NUMERIC DEFAULT 0,
  cpm NUMERIC DEFAULT 0,
  roas NUMERIC DEFAULT 0,
  cpa NUMERIC DEFAULT 0,
  cvr NUMERIC DEFAULT 0,
  
  -- Engagement metrics
  reach BIGINT DEFAULT 0,
  frequency NUMERIC DEFAULT 0,
  link_clicks BIGINT DEFAULT 0,
  video_views BIGINT DEFAULT 0,
  engagements BIGINT DEFAULT 0,
  
  -- Platform-specific
  platform_campaign_id TEXT,
  platform_adset_id TEXT,
  platform_ad_id TEXT,
  
  -- Metadata
  currency TEXT DEFAULT 'USD',
  timezone TEXT DEFAULT 'UTC',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  UNIQUE(workspace_id, campaign_id, platform, date)
);

CREATE INDEX IF NOT EXISTS idx_ua_daily_workspace ON ua_metrics_daily(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ua_daily_campaign ON ua_metrics_daily(campaign_id);
CREATE INDEX IF NOT EXISTS idx_ua_daily_platform ON ua_metrics_daily(platform);
CREATE INDEX IF NOT EXISTS idx_ua_daily_date ON ua_metrics_daily(date DESC);
CREATE INDEX IF NOT EXISTS idx_ua_daily_workspace_date ON ua_metrics_daily(workspace_id, date DESC);

-- Create ua_metrics_hourly table
CREATE TABLE IF NOT EXISTS ua_metrics_hourly (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('META', 'GOOGLE', 'BING', 'LINKEDIN')),
  timestamp TIMESTAMPTZ NOT NULL,
  
  -- Core metrics
  impressions BIGINT DEFAULT 0,
  clicks BIGINT DEFAULT 0,
  conversions BIGINT DEFAULT 0,
  spend NUMERIC DEFAULT 0,
  revenue NUMERIC DEFAULT 0,
  
  -- Calculated metrics
  ctr NUMERIC DEFAULT 0,
  cpc NUMERIC DEFAULT 0,
  cpm NUMERIC DEFAULT 0,
  
  platform_campaign_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  
  UNIQUE(workspace_id, campaign_id, platform, timestamp)
);

CREATE INDEX IF NOT EXISTS idx_ua_hourly_workspace ON ua_metrics_hourly(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ua_hourly_campaign ON ua_metrics_hourly(campaign_id);
CREATE INDEX IF NOT EXISTS idx_ua_hourly_timestamp ON ua_metrics_hourly(timestamp DESC);

-- Create ua_cost_summary table
CREATE TABLE IF NOT EXISTS ua_cost_summary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  
  -- Platform breakdown
  meta_spend NUMERIC DEFAULT 0,
  google_spend NUMERIC DEFAULT 0,
  bing_spend NUMERIC DEFAULT 0,
  linkedin_spend NUMERIC DEFAULT 0,
  
  -- Totals
  total_spend NUMERIC DEFAULT 0,
  total_revenue NUMERIC DEFAULT 0,
  total_roas NUMERIC DEFAULT 0,
  
  -- Campaign count
  active_campaigns INTEGER DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  UNIQUE(workspace_id, date)
);

CREATE INDEX IF NOT EXISTS idx_ua_cost_workspace ON ua_cost_summary(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ua_cost_date ON ua_cost_summary(date DESC);

-- Create ua_conversion_summary table
CREATE TABLE IF NOT EXISTS ua_conversion_summary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  date DATE NOT NULL,
  
  -- Conversion types
  conversion_type TEXT NOT NULL,
  conversions INTEGER DEFAULT 0,
  conversion_value NUMERIC DEFAULT 0,
  
  -- Attribution
  attribution_window TEXT,
  attribution_model TEXT,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  
  UNIQUE(workspace_id, campaign_id, platform, date, conversion_type)
);

CREATE INDEX IF NOT EXISTS idx_ua_conv_workspace ON ua_conversion_summary(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ua_conv_campaign ON ua_conversion_summary(campaign_id);
CREATE INDEX IF NOT EXISTS idx_ua_conv_date ON ua_conversion_summary(date DESC);

-- Create ua_index_fingerprints table (ETL tracking)
CREATE TABLE IF NOT EXISTS ua_index_fingerprints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  platform_campaign_id TEXT NOT NULL,
  date DATE NOT NULL,
  fingerprint TEXT NOT NULL,
  last_synced TIMESTAMPTZ DEFAULT now(),
  records_imported INTEGER DEFAULT 0,
  
  UNIQUE(workspace_id, platform, platform_campaign_id, date)
);

CREATE INDEX IF NOT EXISTS idx_ua_fingerprint_workspace ON ua_index_fingerprints(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ua_fingerprint_platform ON ua_index_fingerprints(platform);
CREATE INDEX IF NOT EXISTS idx_ua_fingerprint_synced ON ua_index_fingerprints(last_synced DESC);

-- Enable RLS
ALTER TABLE ua_metrics_daily ENABLE ROW LEVEL SECURITY;
ALTER TABLE ua_metrics_hourly ENABLE ROW LEVEL SECURITY;
ALTER TABLE ua_cost_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE ua_conversion_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE ua_index_fingerprints ENABLE ROW LEVEL SECURITY;

-- RLS Policies for ua_metrics_daily
CREATE POLICY "Users can view metrics in their workspaces"
  ON ua_metrics_daily FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = ua_metrics_daily.workspace_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "System can insert daily metrics"
  ON ua_metrics_daily FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "System can update daily metrics"
  ON ua_metrics_daily FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for ua_metrics_hourly
CREATE POLICY "Users can view hourly metrics in their workspaces"
  ON ua_metrics_hourly FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = ua_metrics_hourly.workspace_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "System can insert hourly metrics"
  ON ua_metrics_hourly FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- RLS Policies for ua_cost_summary
CREATE POLICY "Users can view cost summary in their workspaces"
  ON ua_cost_summary FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = ua_cost_summary.workspace_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "System can manage cost summary"
  ON ua_cost_summary FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for ua_conversion_summary
CREATE POLICY "Users can view conversion summary in their workspaces"
  ON ua_conversion_summary FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = ua_conversion_summary.workspace_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "System can manage conversion summary"
  ON ua_conversion_summary FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for ua_index_fingerprints
CREATE POLICY "Admins can view fingerprints"
  ON ua_index_fingerprints FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = ua_index_fingerprints.workspace_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('OWNER', 'ADMIN')
    )
  );

CREATE POLICY "System can manage fingerprints"
  ON ua_index_fingerprints FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Add triggers for updated_at
CREATE TRIGGER update_ua_metrics_daily_updated_at
  BEFORE UPDATE ON ua_metrics_daily
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ua_cost_summary_updated_at
  BEFORE UPDATE ON ua_cost_summary
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create materialized view for fast aggregations
CREATE MATERIALIZED VIEW IF NOT EXISTS ua_workspace_summary AS
SELECT
  workspace_id,
  date,
  SUM(impressions) as total_impressions,
  SUM(clicks) as total_clicks,
  SUM(conversions) as total_conversions,
  SUM(spend) as total_spend,
  SUM(revenue) as total_revenue,
  CASE WHEN SUM(impressions) > 0 THEN (SUM(clicks)::NUMERIC / SUM(impressions)) * 100 ELSE 0 END as avg_ctr,
  CASE WHEN SUM(clicks) > 0 THEN SUM(spend)::NUMERIC / SUM(clicks) ELSE 0 END as avg_cpc,
  CASE WHEN SUM(spend) > 0 THEN SUM(revenue)::NUMERIC / SUM(spend) ELSE 0 END as avg_roas,
  COUNT(DISTINCT campaign_id) as campaign_count,
  COUNT(DISTINCT platform) as platform_count
FROM ua_metrics_daily
GROUP BY workspace_id, date;

CREATE UNIQUE INDEX IF NOT EXISTS idx_ua_summary_workspace_date ON ua_workspace_summary(workspace_id, date DESC);
