/*
  Seed Data for Development & Testing
  AI Ads SaaS Platform v2.1.0
*/

-- ========================================
-- DEFAULT ADMIN USER
-- ========================================

-- Password: Admin@123 (bcrypt hash)
INSERT INTO users (id, email, name, password_hash, role, email_verified)
VALUES (
  '00000000-0000-0000-0000-000000000001'::UUID,
  'admin@ai-ads.com',
  'Platform Administrator',
  '$2b$10$rQ2Xk6K5ZvJ9nF3Gk9nF3O5YvJ9nF3Gk9nF3O5YvJ9nF3Gk9nF3O',
  'SUPER_ADMIN',
  TRUE
) ON CONFLICT (email) DO NOTHING;

-- Create wallet for admin
INSERT INTO wallets (user_id, balance, currency)
VALUES (
  '00000000-0000-0000-0000-000000000001'::UUID,
  1000.00,
  'USD'
) ON CONFLICT (user_id) DO NOTHING;

-- ========================================
-- DEMO AGENCY & USERS
-- ========================================

-- Demo agency owner
INSERT INTO users (id, email, name, password_hash, role, email_verified)
VALUES (
  '00000000-0000-0000-0000-000000000002'::UUID,
  'demo@agency.com',
  'Demo Agency Owner',
  '$2b$10$rQ2Xk6K5ZvJ9nF3Gk9nF3O5YvJ9nF3Gk9nF3O5YvJ9nF3Gk9nF3O',
  'AGENCY_OWNER',
  TRUE
) ON CONFLICT (email) DO NOTHING;

-- Create wallet for demo owner
INSERT INTO wallets (user_id, balance, currency)
VALUES (
  '00000000-0000-0000-0000-000000000002'::UUID,
  500.00,
  'USD'
) ON CONFLICT (user_id) DO NOTHING;

-- Demo agency
INSERT INTO agencies (id, name, owner_id, subscription_tier, max_members, max_businesses)
VALUES (
  '00000000-0000-0000-0000-000000000001'::UUID,
  'Demo Marketing Agency',
  '00000000-0000-0000-0000-000000000002'::UUID,
  'professional',
  20,
  50
) ON CONFLICT (id) DO NOTHING;

-- Demo business
INSERT INTO businesses (id, agency_id, name, industry, website)
VALUES (
  '00000000-0000-0000-0000-000000000001'::UUID,
  '00000000-0000-0000-0000-000000000001'::UUID,
  'Demo E-commerce Store',
  'Retail',
  'https://demo-store.com'
) ON CONFLICT (id) DO NOTHING;

-- ========================================
-- OAUTH PROVIDER CONFIGURATIONS
-- ========================================

-- Meta (Facebook) OAuth
INSERT INTO oauth_providers (provider, client_id, client_secret, redirect_uri, enabled, scopes)
VALUES (
  'meta',
  'REPLACE_WITH_YOUR_META_CLIENT_ID',
  'REPLACE_WITH_YOUR_META_CLIENT_SECRET',
  'https://your-domain.com/api/oauth/meta/callback',
  FALSE,
  ARRAY['ads_management', 'ads_read', 'business_management']
) ON CONFLICT (provider) DO NOTHING;

-- Google Ads OAuth
INSERT INTO oauth_providers (provider, client_id, client_secret, redirect_uri, enabled, scopes)
VALUES (
  'google',
  'REPLACE_WITH_YOUR_GOOGLE_CLIENT_ID',
  'REPLACE_WITH_YOUR_GOOGLE_CLIENT_SECRET',
  'https://your-domain.com/api/oauth/google/callback',
  FALSE,
  ARRAY['https://www.googleapis.com/auth/adwords']
) ON CONFLICT (provider) DO NOTHING;

-- Microsoft Bing Ads OAuth
INSERT INTO oauth_providers (provider, client_id, client_secret, redirect_uri, enabled, scopes)
VALUES (
  'bing',
  'REPLACE_WITH_YOUR_BING_CLIENT_ID',
  'REPLACE_WITH_YOUR_BING_CLIENT_SECRET',
  'https://your-domain.com/api/oauth/bing/callback',
  FALSE,
  ARRAY['bingads.manage']
) ON CONFLICT (provider) DO NOTHING;

-- ========================================
-- NOTIFICATION TYPES SEED
-- ========================================

-- System welcome notification for admin
INSERT INTO notifications (user_id, type, title, message, read)
VALUES (
  '00000000-0000-0000-0000-000000000001'::UUID,
  'system',
  'Welcome to AI Ads Platform',
  'Your platform is now ready. Complete the OAuth configuration to start creating campaigns.',
  FALSE
);

-- ========================================
-- DEFAULT DASHBOARD AI SETTINGS
-- ========================================

INSERT INTO dashboard_ai_settings (user_id, insights_enabled, auto_optimization, ai_budget_limit, preferred_models)
VALUES (
  '00000000-0000-0000-0000-000000000001'::UUID,
  TRUE,
  FALSE,
  100.00,
  '["gpt-4", "claude-3-sonnet"]'::JSONB
) ON CONFLICT (user_id) DO NOTHING;

INSERT INTO dashboard_ai_settings (user_id, insights_enabled, auto_optimization, ai_budget_limit, preferred_models)
VALUES (
  '00000000-0000-0000-0000-000000000002'::UUID,
  TRUE,
  FALSE,
  50.00,
  '["gpt-3.5-turbo"]'::JSONB
) ON CONFLICT (user_id) DO NOTHING;

-- ========================================
-- SAMPLE AUTOPILOT RULES
-- ========================================

-- Pause underperforming campaigns
INSERT INTO autopilot_rules (
  id,
  user_id,
  name,
  rule_type,
  enabled,
  conditions,
  actions,
  priority
) VALUES (
  '00000000-0000-0000-0000-000000000001'::UUID,
  '00000000-0000-0000-0000-000000000002'::UUID,
  'Pause Campaigns with High CPA',
  'pause_underperforming',
  FALSE,
  '{"cpa": {"greater_than": 100}, "min_conversions": 10}'::JSONB,
  '{"action": "pause_campaign", "notification": true}'::JSONB,
  1
) ON CONFLICT (id) DO NOTHING;

-- Scale winning campaigns
INSERT INTO autopilot_rules (
  id,
  user_id,
  name,
  rule_type,
  enabled,
  conditions,
  actions,
  priority
) VALUES (
  '00000000-0000-0000-0000-000000000002'::UUID,
  '00000000-0000-0000-0000-000000000002'::UUID,
  'Increase Budget for High ROAS Campaigns',
  'budget_optimization',
  FALSE,
  '{"roas": {"greater_than": 3.0}, "min_spend": 50}'::JSONB,
  '{"action": "increase_budget", "percentage": 20, "max_budget": 500}'::JSONB,
  2
) ON CONFLICT (id) DO NOTHING;

-- ========================================
-- SAMPLE AUDIENCE SEGMENTS
-- ========================================

INSERT INTO audience_segments (
  id,
  user_id,
  name,
  description,
  segment_type,
  criteria,
  platform
) VALUES (
  '00000000-0000-0000-0000-000000000001'::UUID,
  '00000000-0000-0000-0000-000000000002'::UUID,
  'High-Intent Shoppers',
  'Users who have shown high purchase intent in the last 30 days',
  'behavioral',
  '{"behaviors": ["product_views", "add_to_cart"], "timeframe": "30_days", "frequency": {"min": 3}}'::JSONB,
  'meta'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO audience_segments (
  id,
  user_id,
  name,
  description,
  segment_type,
  criteria,
  platform
) VALUES (
  '00000000-0000-0000-0000-000000000002'::UUID,
  '00000000-0000-0000-0000-000000000002'::UUID,
  'Young Professionals 25-34',
  'Urban professionals with disposable income',
  'demographic',
  '{"age_range": [25, 34], "interests": ["technology", "fashion", "travel"], "income": "high"}'::JSONB,
  'google'
) ON CONFLICT (id) DO NOTHING;

-- ========================================
-- SAMPLE CULTURAL INSIGHTS
-- ========================================

INSERT INTO ml_cultural_insights (country_code, language, insight_category, insights, source, confidence)
VALUES (
  'US',
  'en',
  'holidays',
  '{"major_holidays": ["Thanksgiving", "Black Friday", "Cyber Monday", "Christmas"], "peak_shopping": ["November", "December"]}'::JSONB,
  'Cultural database',
  0.95
) ON CONFLICT (country_code, language, insight_category) DO NOTHING;

INSERT INTO ml_cultural_insights (country_code, language, insight_category, insights, source, confidence)
VALUES (
  'US',
  'en',
  'preferences',
  '{"ad_style": "direct", "cta_effectiveness": "high", "video_length": "15-30s", "preferred_platforms": ["Instagram", "Facebook", "TikTok"]}'::JSONB,
  'Market research',
  0.90
) ON CONFLICT (country_code, language, insight_category) DO NOTHING;

INSERT INTO ml_cultural_insights (country_code, language, insight_category, insights, source, confidence)
VALUES (
  'JP',
  'ja',
  'preferences',
  '{"ad_style": "subtle", "color_preferences": ["white", "red"], "formality": "high", "testimonials": "important"}'::JSONB,
  'Cultural database',
  0.92
) ON CONFLICT (country_code, language, insight_category) DO NOTHING;

-- ========================================
-- CLEANUP OLD DATA FUNCTION
-- ========================================

-- Function to clean up old logs and temporary data
CREATE OR REPLACE FUNCTION cleanup_old_data()
RETURNS void AS $$
BEGIN
  -- Delete old audit logs (older than 1 year)
  DELETE FROM audit_logs WHERE created_at < NOW() - INTERVAL '1 year';
  
  -- Delete old analytics events (older than 6 months)
  DELETE FROM analytics_events WHERE created_at < NOW() - INTERVAL '6 months';
  
  -- Delete old webhook deliveries (older than 3 months)
  DELETE FROM webhook_deliveries WHERE created_at < NOW() - INTERVAL '3 months';
  
  -- Delete expired sessions
  DELETE FROM user_sessions WHERE expires_at < NOW();
  
  -- Delete used password reset tokens (older than 1 day)
  DELETE FROM password_reset_tokens WHERE used = TRUE AND created_at < NOW() - INTERVAL '1 day';
  
  -- Delete used email verification tokens (older than 1 day)
  DELETE FROM email_verification_tokens WHERE used = TRUE AND created_at < NOW() - INTERVAL '1 day';
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- INDEXES FOR PERFORMANCE
-- ========================================

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_campaigns_user_status ON campaigns(user_id, status);
CREATE INDEX IF NOT EXISTS idx_campaigns_business_status ON campaigns(business_id, status);
CREATE INDEX IF NOT EXISTS idx_payments_user_status ON payments(user_id, status);
CREATE INDEX IF NOT EXISTS idx_oauth_tokens_user_provider ON oauth_tokens(user_id, provider);

-- Partial indexes for active records
CREATE INDEX IF NOT EXISTS idx_active_campaigns ON campaigns(id) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_active_ad_accounts ON ad_accounts(id) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_running_ab_tests ON ab_tests(id) WHERE status = 'running';

-- ========================================
-- STATISTICS
-- ========================================

-- Analyze tables for query optimization
ANALYZE users;
ANALYZE agencies;
ANALYZE campaigns;
ANALYZE ad_accounts;
ANALYZE payments;
ANALYZE wallets;
ANALYZE oauth_tokens;
ANALYZE ab_tests;
ANALYZE autopilot_rules;
ANALYZE audience_segments;
ANALYZE analytics_events;
ANALYZE ml_generation_logs;
