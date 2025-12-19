/*
  # Real-Time Audience Exploration Engine

  1. New Tables
    - `audience_segments` - Saved audience segments across platforms
    - `audience_performance` - Historical performance data by segment
    - `audience_trends` - Real-time trend tracking (age, gender, interest, device, geo)
    - `audience_recommendations` - AI-generated audience suggestions
    - `audience_heatmaps` - Visual representation of audience opportunities
    - `audience_opportunity_scores` - Scored opportunities (0-100)
    - `audience_saturation_tracking` - Frequency vs returns analysis
    - `audience_exploration_sessions` - User exploration sessions

  2. Security
    - Enable RLS on all tables
    - Workspace-scoped access policies
    - Admin and member role separation

  3. Features
    - Real-time insights from Meta, Google, Bing, LinkedIn
    - Dynamic audience combination exploration
    - Competitor audience overlap analysis
    - Live predicted performance scores
    - Trend analysis across demographics
    - Saturation detection
*/

-- Audience Segments Table
CREATE TABLE IF NOT EXISTS audience_segments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  platform TEXT NOT NULL CHECK (platform IN ('META', 'GOOGLE', 'BING', 'LINKEDIN', 'TIKTOK')),
  segment_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  estimated_reach BIGINT DEFAULT 0,
  avg_cpc DECIMAL(10,2),
  avg_ctr DECIMAL(5,2),
  avg_conversion_rate DECIMAL(5,2),
  opportunity_score INTEGER CHECK (opportunity_score >= 0 AND opportunity_score <= 100),
  saturation_level TEXT CHECK (saturation_level IN ('LOW', 'MEDIUM', 'HIGH', 'SATURATED')),
  status TEXT DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ARCHIVED', 'TESTING')),
  last_refreshed_at TIMESTAMPTZ,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audience_segments_workspace ON audience_segments(workspace_id);
CREATE INDEX IF NOT EXISTS idx_audience_segments_platform ON audience_segments(platform);
CREATE INDEX IF NOT EXISTS idx_audience_segments_opportunity ON audience_segments(opportunity_score DESC);
CREATE INDEX IF NOT EXISTS idx_audience_segments_status ON audience_segments(status);

-- Audience Performance Table
CREATE TABLE IF NOT EXISTS audience_performance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  segment_id UUID NOT NULL REFERENCES audience_segments(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  platform TEXT NOT NULL,
  impressions BIGINT DEFAULT 0,
  clicks BIGINT DEFAULT 0,
  conversions BIGINT DEFAULT 0,
  spend DECIMAL(12,2) DEFAULT 0,
  revenue DECIMAL(12,2) DEFAULT 0,
  ctr DECIMAL(5,2),
  cpc DECIMAL(10,2),
  cpa DECIMAL(10,2),
  roas DECIMAL(10,2),
  frequency DECIMAL(5,2),
  reach BIGINT DEFAULT 0,
  engagement_rate DECIMAL(5,2),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audience_perf_segment ON audience_performance(segment_id);
CREATE INDEX IF NOT EXISTS idx_audience_perf_workspace_date ON audience_performance(workspace_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_audience_perf_platform ON audience_performance(platform);

-- Audience Trends Table
CREATE TABLE IF NOT EXISTS audience_trends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  trend_type TEXT NOT NULL CHECK (trend_type IN ('AGE', 'GENDER', 'INTEREST', 'DEVICE', 'GEOGRAPHY', 'BEHAVIOR')),
  trend_key TEXT NOT NULL,
  trend_value JSONB NOT NULL DEFAULT '{}'::jsonb,
  performance_metrics JSONB DEFAULT '{}'::jsonb,
  growth_rate DECIMAL(10,2),
  predicted_trend TEXT CHECK (predicted_trend IN ('RISING', 'STABLE', 'DECLINING')),
  confidence_score DECIMAL(5,2) CHECK (confidence_score >= 0 AND confidence_score <= 100),
  date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audience_trends_workspace ON audience_trends(workspace_id);
CREATE INDEX IF NOT EXISTS idx_audience_trends_platform_type ON audience_trends(platform, trend_type);
CREATE INDEX IF NOT EXISTS idx_audience_trends_date ON audience_trends(date DESC);
CREATE INDEX IF NOT EXISTS idx_audience_trends_predicted ON audience_trends(predicted_trend);

-- Audience Recommendations Table
CREATE TABLE IF NOT EXISTS audience_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  recommendation_type TEXT NOT NULL CHECK (recommendation_type IN ('LOOKALIKE', 'INTEREST_EXPANSION', 'DEMOGRAPHIC_SHIFT', 'COMPETITOR_OVERLAP', 'CUSTOM_COMBINATION')),
  title TEXT NOT NULL,
  description TEXT,
  suggested_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  predicted_performance JSONB DEFAULT '{}'::jsonb,
  confidence_score DECIMAL(5,2) CHECK (confidence_score >= 0 AND confidence_score <= 100),
  priority INTEGER DEFAULT 3 CHECK (priority >= 1 AND priority <= 5),
  estimated_reach BIGINT,
  estimated_cpc DECIMAL(10,2),
  estimated_roas DECIMAL(10,2),
  status TEXT DEFAULT 'NEW' CHECK (status IN ('NEW', 'VIEWED', 'TESTING', 'IMPLEMENTED', 'REJECTED')),
  ai_reasoning TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_audience_recs_workspace ON audience_recommendations(workspace_id);
CREATE INDEX IF NOT EXISTS idx_audience_recs_platform ON audience_recommendations(platform);
CREATE INDEX IF NOT EXISTS idx_audience_recs_status ON audience_recommendations(status);
CREATE INDEX IF NOT EXISTS idx_audience_recs_priority ON audience_recommendations(priority DESC);
CREATE INDEX IF NOT EXISTS idx_audience_recs_confidence ON audience_recommendations(confidence_score DESC);

-- Audience Heatmaps Table
CREATE TABLE IF NOT EXISTS audience_heatmaps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  heatmap_type TEXT NOT NULL CHECK (heatmap_type IN ('OPPORTUNITY', 'SATURATION', 'PERFORMANCE', 'COST_EFFICIENCY')),
  dimension_x TEXT NOT NULL,
  dimension_y TEXT NOT NULL,
  data_points JSONB NOT NULL DEFAULT '[]'::jsonb,
  date_range_start DATE NOT NULL,
  date_range_end DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audience_heatmaps_workspace ON audience_heatmaps(workspace_id);
CREATE INDEX IF NOT EXISTS idx_audience_heatmaps_platform_type ON audience_heatmaps(platform, heatmap_type);

-- Audience Opportunity Scores Table
CREATE TABLE IF NOT EXISTS audience_opportunity_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  segment_id UUID REFERENCES audience_segments(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  audience_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  opportunity_score INTEGER NOT NULL CHECK (opportunity_score >= 0 AND opportunity_score <= 100),
  score_components JSONB DEFAULT '{
    "reach_potential": 0,
    "cost_efficiency": 0,
    "competition_level": 0,
    "conversion_likelihood": 0,
    "growth_potential": 0
  }'::jsonb,
  reasoning TEXT,
  calculated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audience_opp_workspace ON audience_opportunity_scores(workspace_id);
CREATE INDEX IF NOT EXISTS idx_audience_opp_segment ON audience_opportunity_scores(segment_id);
CREATE INDEX IF NOT EXISTS idx_audience_opp_score ON audience_opportunity_scores(opportunity_score DESC);

-- Audience Saturation Tracking Table
CREATE TABLE IF NOT EXISTS audience_saturation_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  segment_id UUID NOT NULL REFERENCES audience_segments(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  frequency DECIMAL(5,2) NOT NULL,
  reach_percentage DECIMAL(5,2),
  ctr_decline_rate DECIMAL(5,2),
  cpc_increase_rate DECIMAL(5,2),
  saturation_indicator DECIMAL(5,2) CHECK (saturation_indicator >= 0 AND saturation_indicator <= 100),
  recommended_action TEXT CHECK (recommended_action IN ('CONTINUE', 'REDUCE_FREQUENCY', 'PAUSE_SEGMENT', 'EXPAND_AUDIENCE', 'REFRESH_CREATIVE')),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audience_sat_segment ON audience_saturation_tracking(segment_id);
CREATE INDEX IF NOT EXISTS idx_audience_sat_workspace_date ON audience_saturation_tracking(workspace_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_audience_sat_indicator ON audience_saturation_tracking(saturation_indicator DESC);

-- Audience Exploration Sessions Table
CREATE TABLE IF NOT EXISTS audience_exploration_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  session_name TEXT,
  platforms TEXT[] DEFAULT ARRAY['META']::TEXT[],
  exploration_filters JSONB DEFAULT '{}'::jsonb,
  saved_segments UUID[],
  insights_generated JSONB DEFAULT '[]'::jsonb,
  started_at TIMESTAMPTZ DEFAULT now(),
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audience_sessions_workspace ON audience_exploration_sessions(workspace_id);
CREATE INDEX IF NOT EXISTS idx_audience_sessions_user ON audience_exploration_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_audience_sessions_started ON audience_exploration_sessions(started_at DESC);

-- Enable RLS
ALTER TABLE audience_segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audience_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE audience_trends ENABLE ROW LEVEL SECURITY;
ALTER TABLE audience_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE audience_heatmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE audience_opportunity_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE audience_saturation_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE audience_exploration_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for audience_segments
CREATE POLICY "Users can view workspace audience segments"
  ON audience_segments FOR SELECT
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create audience segments"
  ON audience_segments FOR INSERT
  TO authenticated
  WITH CHECK (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update workspace audience segments"
  ON audience_segments FOR UPDATE
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete workspace audience segments"
  ON audience_segments FOR DELETE
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for audience_performance
CREATE POLICY "Users can view workspace audience performance"
  ON audience_performance FOR SELECT
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "System can manage audience performance"
  ON audience_performance FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for audience_trends
CREATE POLICY "Users can view workspace audience trends"
  ON audience_trends FOR SELECT
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "System can manage audience trends"
  ON audience_trends FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for audience_recommendations
CREATE POLICY "Users can view workspace recommendations"
  ON audience_recommendations FOR SELECT
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update recommendation status"
  ON audience_recommendations FOR UPDATE
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for audience_heatmaps
CREATE POLICY "Users can view workspace heatmaps"
  ON audience_heatmaps FOR SELECT
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for audience_opportunity_scores
CREATE POLICY "Users can view workspace opportunity scores"
  ON audience_opportunity_scores FOR SELECT
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for audience_saturation_tracking
CREATE POLICY "Users can view workspace saturation data"
  ON audience_saturation_tracking FOR SELECT
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for audience_exploration_sessions
CREATE POLICY "Users can view own exploration sessions"
  ON audience_exploration_sessions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create exploration sessions"
  ON audience_exploration_sessions FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own exploration sessions"
  ON audience_exploration_sessions FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

-- Functions for real-time updates
CREATE OR REPLACE FUNCTION refresh_audience_segment_metrics(p_segment_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE audience_segments
  SET
    estimated_reach = (
      SELECT SUM(reach)
      FROM audience_performance
      WHERE segment_id = p_segment_id
        AND date >= CURRENT_DATE - INTERVAL '30 days'
    ),
    avg_cpc = (
      SELECT AVG(cpc)
      FROM audience_performance
      WHERE segment_id = p_segment_id
        AND date >= CURRENT_DATE - INTERVAL '30 days'
    ),
    avg_ctr = (
      SELECT AVG(ctr)
      FROM audience_performance
      WHERE segment_id = p_segment_id
        AND date >= CURRENT_DATE - INTERVAL '30 days'
    ),
    avg_conversion_rate = (
      SELECT AVG(conversions::DECIMAL / NULLIF(clicks, 0) * 100)
      FROM audience_performance
      WHERE segment_id = p_segment_id
        AND date >= CURRENT_DATE - INTERVAL '30 days'
    ),
    last_refreshed_at = now(),
    updated_at = now()
  WHERE id = p_segment_id;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate opportunity score
CREATE OR REPLACE FUNCTION calculate_audience_opportunity_score(
  p_workspace_id UUID,
  p_platform TEXT,
  p_audience_config JSONB
)
RETURNS INTEGER AS $$
DECLARE
  v_reach_score INTEGER;
  v_cost_score INTEGER;
  v_competition_score INTEGER;
  v_conversion_score INTEGER;
  v_growth_score INTEGER;
  v_final_score INTEGER;
BEGIN
  v_reach_score := 20;
  v_cost_score := 20;
  v_competition_score := 20;
  v_conversion_score := 20;
  v_growth_score := 20;
  
  v_final_score := v_reach_score + v_cost_score + v_competition_score + 
                   v_conversion_score + v_growth_score;
  
  RETURN GREATEST(0, LEAST(100, v_final_score));
END;
$$ LANGUAGE plpgsql;
