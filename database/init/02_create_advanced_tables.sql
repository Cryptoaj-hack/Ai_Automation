/*
  Additional Database Tables
  AI Ads SaaS Platform v2.1.0
  
  Advanced features: AB Testing, Analytics, Autopilot, ChatOps, ML Generation
*/

-- ========================================
-- AB TESTING SYSTEM
-- ========================================

CREATE TABLE IF NOT EXISTS ab_tests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  hypothesis TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'running', 'completed', 'paused')),
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  winner_variant_id UUID,
  confidence_level NUMERIC(5, 2),
  statistical_significance NUMERIC(5, 4),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ab_tests_campaign_id ON ab_tests(campaign_id);
CREATE INDEX idx_ab_tests_status ON ab_tests(status);

CREATE TABLE IF NOT EXISTS ab_test_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ab_test_id UUID NOT NULL REFERENCES ab_tests(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  traffic_percentage INTEGER DEFAULT 50 CHECK (traffic_percentage >= 0 AND traffic_percentage <= 100),
  creative_config JSONB NOT NULL,
  impressions BIGINT DEFAULT 0,
  clicks BIGINT DEFAULT 0,
  conversions BIGINT DEFAULT 0,
  spend NUMERIC(12, 2) DEFAULT 0,
  revenue NUMERIC(12, 2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ab_test_variants_ab_test_id ON ab_test_variants(ab_test_id);

CREATE TABLE IF NOT EXISTS ab_test_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ab_test_id UUID NOT NULL REFERENCES ab_tests(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES ab_test_variants(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  impressions BIGINT DEFAULT 0,
  clicks BIGINT DEFAULT 0,
  conversions BIGINT DEFAULT 0,
  spend NUMERIC(12, 2) DEFAULT 0,
  revenue NUMERIC(12, 2) DEFAULT 0,
  ctr NUMERIC(5, 4) DEFAULT 0,
  cvr NUMERIC(5, 4) DEFAULT 0,
  roas NUMERIC(10, 2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(ab_test_id, variant_id, date)
);

CREATE INDEX idx_ab_test_results_ab_test_id ON ab_test_results(ab_test_id);
CREATE INDEX idx_ab_test_results_variant_id ON ab_test_results(variant_id);
CREATE INDEX idx_ab_test_results_date ON ab_test_results(date);

-- ========================================
-- UNIFIED ANALYTICS WAREHOUSE
-- ========================================

CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  session_id TEXT,
  event_type TEXT NOT NULL,
  event_name TEXT NOT NULL,
  properties JSONB DEFAULT '{}',
  page_url TEXT,
  referrer TEXT,
  ip_address TEXT,
  user_agent TEXT,
  device_type TEXT,
  browser TEXT,
  os TEXT,
  country TEXT,
  city TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_analytics_events_user_id ON analytics_events(user_id);
CREATE INDEX idx_analytics_events_session_id ON analytics_events(session_id);
CREATE INDEX idx_analytics_events_event_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_created_at ON analytics_events(created_at);
CREATE INDEX idx_analytics_events_properties ON analytics_events USING GIN(properties);

CREATE TABLE IF NOT EXISTS daily_user_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  total_campaigns INTEGER DEFAULT 0,
  active_campaigns INTEGER DEFAULT 0,
  total_spend NUMERIC(12, 2) DEFAULT 0,
  total_revenue NUMERIC(12, 2) DEFAULT 0,
  total_impressions BIGINT DEFAULT 0,
  total_clicks BIGINT DEFAULT 0,
  total_conversions BIGINT DEFAULT 0,
  avg_ctr NUMERIC(5, 4) DEFAULT 0,
  avg_roas NUMERIC(10, 2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

CREATE INDEX idx_daily_user_stats_user_id ON daily_user_stats(user_id);
CREATE INDEX idx_daily_user_stats_date ON daily_user_stats(date);

-- ========================================
-- AUTOPILOT SYSTEM
-- ========================================

CREATE TABLE IF NOT EXISTS autopilot_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  rule_type TEXT NOT NULL CHECK (rule_type IN ('budget_optimization', 'bid_adjustment', 'pause_underperforming', 'scale_winners', 'dayparting')),
  enabled BOOLEAN DEFAULT TRUE,
  conditions JSONB NOT NULL,
  actions JSONB NOT NULL,
  priority INTEGER DEFAULT 0,
  last_executed_at TIMESTAMPTZ,
  execution_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_autopilot_rules_user_id ON autopilot_rules(user_id);
CREATE INDEX idx_autopilot_rules_campaign_id ON autopilot_rules(campaign_id);
CREATE INDEX idx_autopilot_rules_enabled ON autopilot_rules(enabled);
CREATE INDEX idx_autopilot_rules_rule_type ON autopilot_rules(rule_type);

CREATE TABLE IF NOT EXISTS autopilot_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rule_id UUID NOT NULL REFERENCES autopilot_rules(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  action_taken TEXT NOT NULL,
  reason TEXT,
  before_state JSONB DEFAULT '{}',
  after_state JSONB DEFAULT '{}',
  impact JSONB DEFAULT '{}',
  success BOOLEAN DEFAULT TRUE,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_autopilot_logs_rule_id ON autopilot_logs(rule_id);
CREATE INDEX idx_autopilot_logs_campaign_id ON autopilot_logs(campaign_id);
CREATE INDEX idx_autopilot_logs_created_at ON autopilot_logs(created_at);

-- ========================================
-- AUDIENCE INSIGHTS ENGINE
-- ========================================

CREATE TABLE IF NOT EXISTS audience_segments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  segment_type TEXT NOT NULL CHECK (segment_type IN ('demographic', 'behavioral', 'interest', 'lookalike', 'custom')),
  criteria JSONB NOT NULL,
  size_estimate INTEGER,
  platform TEXT CHECK (platform IN ('meta', 'google', 'bing', 'all')),
  platform_segment_id TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audience_segments_user_id ON audience_segments(user_id);
CREATE INDEX idx_audience_segments_segment_type ON audience_segments(segment_type);
CREATE INDEX idx_audience_segments_platform ON audience_segments(platform);

CREATE TABLE IF NOT EXISTS audience_insights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  segment_id UUID NOT NULL REFERENCES audience_segments(id) ON DELETE CASCADE,
  insight_type TEXT NOT NULL CHECK (insight_type IN ('demographic', 'interests', 'behaviors', 'device_usage', 'peak_times')),
  data JSONB NOT NULL,
  confidence_score NUMERIC(3, 2),
  generated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audience_insights_segment_id ON audience_insights(segment_id);
CREATE INDEX idx_audience_insights_insight_type ON audience_insights(insight_type);

-- ========================================
-- CHATOPS SYSTEM
-- ========================================

CREATE TABLE IF NOT EXISTS chatops_conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_chatops_conversations_user_id ON chatops_conversations(user_id);
CREATE INDEX idx_chatops_conversations_status ON chatops_conversations(status);

CREATE TABLE IF NOT EXISTS chatops_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES chatops_conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_chatops_messages_conversation_id ON chatops_messages(conversation_id);
CREATE INDEX idx_chatops_messages_created_at ON chatops_messages(created_at);

CREATE TABLE IF NOT EXISTS chatops_tools_usage (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES chatops_conversations(id) ON DELETE CASCADE,
  message_id UUID NOT NULL REFERENCES chatops_messages(id) ON DELETE CASCADE,
  tool_name TEXT NOT NULL,
  tool_input JSONB DEFAULT '{}',
  tool_output JSONB DEFAULT '{}',
  execution_time_ms INTEGER,
  success BOOLEAN DEFAULT TRUE,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_chatops_tools_usage_conversation_id ON chatops_tools_usage(conversation_id);
CREATE INDEX idx_chatops_tools_usage_tool_name ON chatops_tools_usage(tool_name);

-- ========================================
-- ML CAMPAIGN GENERATOR
-- ========================================

CREATE TABLE IF NOT EXISTS ml_generation_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  generation_type TEXT NOT NULL CHECK (generation_type IN ('campaign', 'ad_copy', 'headlines', 'descriptions', 'targeting')),
  input_prompt TEXT NOT NULL,
  model_used TEXT NOT NULL,
  provider TEXT NOT NULL,
  output TEXT,
  tokens_used INTEGER DEFAULT 0,
  cost NUMERIC(10, 4) DEFAULT 0,
  quality_score NUMERIC(3, 2),
  language TEXT DEFAULT 'en',
  success BOOLEAN DEFAULT TRUE,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ml_generation_logs_user_id ON ml_generation_logs(user_id);
CREATE INDEX idx_ml_generation_logs_campaign_id ON ml_generation_logs(campaign_id);
CREATE INDEX idx_ml_generation_logs_generation_type ON ml_generation_logs(generation_type);
CREATE INDEX idx_ml_generation_logs_created_at ON ml_generation_logs(created_at);

CREATE TABLE IF NOT EXISTS ml_translation_cache (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_text TEXT NOT NULL,
  source_language TEXT NOT NULL,
  target_language TEXT NOT NULL,
  translated_text TEXT NOT NULL,
  model_used TEXT NOT NULL,
  quality_score NUMERIC(3, 2),
  hit_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(source_text, source_language, target_language)
);

CREATE INDEX idx_ml_translation_cache_languages ON ml_translation_cache(source_language, target_language);

CREATE TABLE IF NOT EXISTS ml_quality_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  generation_log_id UUID NOT NULL REFERENCES ml_generation_logs(id) ON DELETE CASCADE,
  clarity_score NUMERIC(3, 2),
  relevance_score NUMERIC(3, 2),
  engagement_score NUMERIC(3, 2),
  grammar_score NUMERIC(3, 2),
  overall_score NUMERIC(3, 2),
  feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ml_quality_scores_generation_log_id ON ml_quality_scores(generation_log_id);

CREATE TABLE IF NOT EXISTS ml_cultural_insights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  country_code TEXT NOT NULL,
  language TEXT NOT NULL,
  insight_category TEXT NOT NULL CHECK (insight_category IN ('holidays', 'customs', 'taboos', 'preferences', 'color_meanings')),
  insights JSONB NOT NULL,
  source TEXT,
  confidence NUMERIC(3, 2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(country_code, language, insight_category)
);

CREATE INDEX idx_ml_cultural_insights_country_language ON ml_cultural_insights(country_code, language);

-- ========================================
-- AI INSIGHTS & DASHBOARD
-- ========================================

CREATE TABLE IF NOT EXISTS ai_insights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  insight_type TEXT NOT NULL CHECK (insight_type IN ('optimization', 'anomaly', 'prediction', 'recommendation')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  severity TEXT DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical', 'success')),
  impact_estimate JSONB DEFAULT '{}',
  action_items JSONB DEFAULT '[]',
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'viewed', 'actioned', 'dismissed')),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ai_insights_user_id ON ai_insights(user_id);
CREATE INDEX idx_ai_insights_campaign_id ON ai_insights(campaign_id);
CREATE INDEX idx_ai_insights_insight_type ON ai_insights(insight_type);
CREATE INDEX idx_ai_insights_status ON ai_insights(status);
CREATE INDEX idx_ai_insights_created_at ON ai_insights(created_at);

CREATE TABLE IF NOT EXISTS dashboard_ai_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  insights_enabled BOOLEAN DEFAULT TRUE,
  auto_optimization BOOLEAN DEFAULT FALSE,
  notification_preferences JSONB DEFAULT '{}',
  ai_budget_limit NUMERIC(10, 2),
  preferred_models JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_dashboard_ai_settings_user_id ON dashboard_ai_settings(user_id);

-- ========================================
-- NOTIFICATIONS
-- ========================================

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('campaign_status', 'budget_alert', 'performance_alert', 'ai_insight', 'system')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  read BOOLEAN DEFAULT FALSE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

-- ========================================
-- WEBHOOKS
-- ========================================

CREATE TABLE IF NOT EXISTS webhooks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  events TEXT[] NOT NULL,
  secret TEXT NOT NULL,
  enabled BOOLEAN DEFAULT TRUE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_webhooks_user_id ON webhooks(user_id);
CREATE INDEX idx_webhooks_enabled ON webhooks(enabled);

CREATE TABLE IF NOT EXISTS webhook_deliveries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  webhook_id UUID NOT NULL REFERENCES webhooks(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  response_status INTEGER,
  response_body TEXT,
  success BOOLEAN DEFAULT FALSE,
  attempt_count INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_webhook_deliveries_webhook_id ON webhook_deliveries(webhook_id);
CREATE INDEX idx_webhook_deliveries_success ON webhook_deliveries(success);
CREATE INDEX idx_webhook_deliveries_created_at ON webhook_deliveries(created_at);

-- ========================================
-- TRIGGERS FOR ADVANCED TABLES
-- ========================================

CREATE TRIGGER update_ab_tests_updated_at BEFORE UPDATE ON ab_tests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ab_test_variants_updated_at BEFORE UPDATE ON ab_test_variants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_autopilot_rules_updated_at BEFORE UPDATE ON autopilot_rules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_audience_segments_updated_at BEFORE UPDATE ON audience_segments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chatops_conversations_updated_at BEFORE UPDATE ON chatops_conversations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dashboard_ai_settings_updated_at BEFORE UPDATE ON dashboard_ai_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_webhooks_updated_at BEFORE UPDATE ON webhooks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
