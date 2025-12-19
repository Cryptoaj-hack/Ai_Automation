/*
  # Autopilot Infrastructure

  1. New Tables
    - `ai_campaign_generations` - AI-generated campaigns
    - `chatops_commands` - ChatOps command history
    - `auto_scale_rules` - Auto-scaling configurations
    - `creative_rankings` - Performance-based creative rankings
    - `optimization_jobs` - Daily/hourly optimization tasks
    - `api_keys` - Public API access tokens
    - `webhooks` - Webhook configurations
    - `integrations` - Third-party integration configs

  2. Security
    - RLS enabled on all tables
    - API key rotation support
    - Webhook signature verification

  3. Performance
    - Indexes for fast lookups
    - Execution history tracking
*/

-- Create ai_campaign_generations table
CREATE TABLE IF NOT EXISTS ai_campaign_generations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  prompt TEXT NOT NULL,
  parsed_intent JSONB DEFAULT '{}'::jsonb,
  generated_campaign JSONB NOT NULL,
  platforms TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'APPROVED', 'PUBLISHED', 'REJECTED')),
  campaign_id UUID REFERENCES campaigns(id),
  generation_time_ms INTEGER,
  ai_model_used TEXT DEFAULT 'gpt-4',
  confidence_score NUMERIC DEFAULT 0.0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_generations_workspace ON ai_campaign_generations(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ai_generations_user ON ai_campaign_generations(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_generations_status ON ai_campaign_generations(status);

-- Create chatops_commands table
CREATE TABLE IF NOT EXISTS chatops_commands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  command TEXT NOT NULL,
  intent TEXT NOT NULL,
  parsed_params JSONB DEFAULT '{}'::jsonb,
  execution_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (execution_status IN ('PENDING', 'EXECUTING', 'SUCCESS', 'FAILED')),
  result JSONB,
  error_message TEXT,
  execution_time_ms INTEGER,
  affected_resources JSONB DEFAULT '[]'::jsonb,
  requires_approval BOOLEAN DEFAULT false,
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chatops_workspace ON chatops_commands(workspace_id);
CREATE INDEX IF NOT EXISTS idx_chatops_user ON chatops_commands(user_id);
CREATE INDEX IF NOT EXISTS idx_chatops_status ON chatops_commands(execution_status);

-- Create auto_scale_rules table
CREATE TABLE IF NOT EXISTS auto_scale_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  rule_name TEXT NOT NULL,
  rule_type TEXT NOT NULL CHECK (rule_type IN ('BUDGET_INCREASE', 'BUDGET_DECREASE', 'PAUSE', 'RESUME', 'HORIZONTAL_SCALE')),
  conditions JSONB NOT NULL,
  actions JSONB NOT NULL,
  target TEXT NOT NULL CHECK (target IN ('CAMPAIGN', 'ADSET', 'AD', 'WORKSPACE')),
  enabled BOOLEAN DEFAULT true,
  priority INTEGER DEFAULT 10,
  cooldown_hours INTEGER DEFAULT 24,
  last_triggered TIMESTAMPTZ,
  trigger_count INTEGER DEFAULT 0,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_autoscale_workspace ON auto_scale_rules(workspace_id);
CREATE INDEX IF NOT EXISTS idx_autoscale_enabled ON auto_scale_rules(enabled);

-- Create auto_scale_executions table
CREATE TABLE IF NOT EXISTS auto_scale_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_id UUID NOT NULL REFERENCES auto_scale_rules(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id),
  triggered_at TIMESTAMPTZ DEFAULT now(),
  conditions_met JSONB NOT NULL,
  actions_taken JSONB NOT NULL,
  before_state JSONB,
  after_state JSONB,
  success BOOLEAN DEFAULT true,
  error_message TEXT,
  execution_time_ms INTEGER
);

CREATE INDEX IF NOT EXISTS idx_autoscale_exec_rule ON auto_scale_executions(rule_id);
CREATE INDEX IF NOT EXISTS idx_autoscale_exec_workspace ON auto_scale_executions(workspace_id);

-- Create creative_rankings table
CREATE TABLE IF NOT EXISTS creative_rankings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  creative_id UUID NOT NULL,
  ranking_date DATE NOT NULL,
  performance_score NUMERIC NOT NULL,
  rank INTEGER NOT NULL,
  total_impressions BIGINT DEFAULT 0,
  total_clicks BIGINT DEFAULT 0,
  total_conversions BIGINT DEFAULT 0,
  avg_ctr NUMERIC DEFAULT 0,
  avg_roas NUMERIC DEFAULT 0,
  fatigue_score NUMERIC DEFAULT 0,
  recommendation TEXT CHECK (recommendation IN ('KEEP', 'TEST_MORE', 'REPLACE', 'PAUSE', 'REFRESH')),
  auto_selected BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(workspace_id, creative_id, ranking_date)
);

CREATE INDEX IF NOT EXISTS idx_creative_rank_workspace ON creative_rankings(workspace_id);
CREATE INDEX IF NOT EXISTS idx_creative_rank_date ON creative_rankings(ranking_date DESC);

-- Create optimization_jobs table
CREATE TABLE IF NOT EXISTS optimization_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
  job_type TEXT NOT NULL CHECK (job_type IN ('HOURLY_MONITORING', 'DAILY_OPTIMIZATION', 'WEEKLY_REPORT', 'AB_EVALUATION', 'CREATIVE_RANKING', 'ANOMALY_DETECTION', 'BUDGET_OPTIMIZATION')),
  schedule TEXT NOT NULL,
  started_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'RUNNING' CHECK (status IN ('RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED')),
  tasks_completed INTEGER DEFAULT 0,
  tasks_total INTEGER DEFAULT 0,
  results JSONB DEFAULT '{}'::jsonb,
  error_message TEXT,
  execution_time_ms INTEGER
);

CREATE INDEX IF NOT EXISTS idx_optimization_jobs_workspace ON optimization_jobs(workspace_id);
CREATE INDEX IF NOT EXISTS idx_optimization_jobs_type ON optimization_jobs(job_type);

-- Create api_keys table
CREATE TABLE IF NOT EXISTS api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  key_name TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  key_prefix TEXT NOT NULL,
  scopes TEXT[] DEFAULT '{}',
  rate_limit INTEGER DEFAULT 1000,
  enabled BOOLEAN DEFAULT true,
  last_used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_api_keys_workspace ON api_keys(workspace_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_hash ON api_keys(key_hash);

-- Create api_usage_logs table
CREATE TABLE IF NOT EXISTS api_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  api_key_id UUID NOT NULL REFERENCES api_keys(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL,
  method TEXT NOT NULL,
  status_code INTEGER NOT NULL,
  response_time_ms INTEGER,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_api_logs_key ON api_usage_logs(api_key_id);
CREATE INDEX IF NOT EXISTS idx_api_logs_workspace ON api_usage_logs(workspace_id);

-- Create webhooks table
CREATE TABLE IF NOT EXISTS webhooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  webhook_name TEXT NOT NULL,
  url TEXT NOT NULL,
  events TEXT[] NOT NULL,
  secret TEXT NOT NULL,
  enabled BOOLEAN DEFAULT true,
  retry_count INTEGER DEFAULT 3,
  timeout_ms INTEGER DEFAULT 5000,
  last_triggered TIMESTAMPTZ,
  success_count INTEGER DEFAULT 0,
  failure_count INTEGER DEFAULT 0,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_webhooks_workspace ON webhooks(workspace_id);
CREATE INDEX IF NOT EXISTS idx_webhooks_enabled ON webhooks(enabled);

-- Create webhook_deliveries table
CREATE TABLE IF NOT EXISTS webhook_deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  webhook_id UUID NOT NULL REFERENCES webhooks(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING', 'SUCCESS', 'FAILED', 'RETRY')),
  status_code INTEGER,
  response_body TEXT,
  attempt_count INTEGER DEFAULT 1,
  next_retry_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_webhook_deliveries_webhook ON webhook_deliveries(webhook_id);
CREATE INDEX IF NOT EXISTS idx_webhook_deliveries_status ON webhook_deliveries(status);

-- Create integrations table
CREATE TABLE IF NOT EXISTS integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  integration_type TEXT NOT NULL CHECK (integration_type IN ('HUBSPOT', 'ZOHO', 'PIPEDRIVE', 'SLACK', 'DISCORD', 'NOTION', 'SHOPIFY', 'WOOCOMMERCE', 'WEBFLOW')),
  integration_name TEXT NOT NULL,
  config JSONB NOT NULL,
  credentials JSONB,
  enabled BOOLEAN DEFAULT true,
  last_synced TIMESTAMPTZ,
  sync_status TEXT DEFAULT 'IDLE' CHECK (sync_status IN ('IDLE', 'SYNCING', 'SUCCESS', 'ERROR')),
  error_message TEXT,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_integrations_workspace ON integrations(workspace_id);
CREATE INDEX IF NOT EXISTS idx_integrations_type ON integrations(integration_type);

-- Create integration_sync_logs table
CREATE TABLE IF NOT EXISTS integration_sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  integration_id UUID NOT NULL REFERENCES integrations(id) ON DELETE CASCADE,
  sync_type TEXT NOT NULL,
  started_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (status IN ('RUNNING', 'SUCCESS', 'FAILED')),
  records_synced INTEGER DEFAULT 0,
  errors JSONB DEFAULT '[]'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_integration_logs_integration ON integration_sync_logs(integration_id);

-- Enable RLS
ALTER TABLE ai_campaign_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatops_commands ENABLE ROW LEVEL SECURITY;
ALTER TABLE auto_scale_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE auto_scale_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE creative_rankings ENABLE ROW LEVEL SECURITY;
ALTER TABLE optimization_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhook_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE integration_sync_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view generations in their workspaces"
  ON ai_campaign_generations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = ai_campaign_generations.workspace_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create generations"
  ON ai_campaign_generations FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = ai_campaign_generations.workspace_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "System can manage all autopilot tables"
  ON ai_campaign_generations FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "System can manage chatops"
  ON chatops_commands FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "System can manage autoscale"
  ON auto_scale_rules FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "System can manage executions"
  ON auto_scale_executions FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "System can manage rankings"
  ON creative_rankings FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "System can manage jobs"
  ON optimization_jobs FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "System can manage api keys"
  ON api_keys FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "System can manage api logs"
  ON api_usage_logs FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "System can manage webhooks"
  ON webhooks FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "System can manage webhook deliveries"
  ON webhook_deliveries FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "System can manage integrations"
  ON integrations FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "System can manage integration logs"
  ON integration_sync_logs FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Add triggers for updated_at
CREATE TRIGGER update_ai_generations_updated_at
  BEFORE UPDATE ON ai_campaign_generations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_autoscale_rules_updated_at
  BEFORE UPDATE ON auto_scale_rules
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_api_keys_updated_at
  BEFORE UPDATE ON api_keys
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_webhooks_updated_at
  BEFORE UPDATE ON webhooks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_integrations_updated_at
  BEFORE UPDATE ON integrations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
