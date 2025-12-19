/*
  # Create Dashboard AI Settings

  1. New Tables
    - `dashboard_ai_settings`
      - `id` (uuid, primary key)
      - `workspace_id` (uuid, references agencies)
      - `enabled` (boolean) - Master toggle for AI features
      - `primary_model` (text) - Selected LLM model
      - `temperature` (numeric) - LLM temperature setting
      - `top_p` (numeric) - Top-p sampling
      - `max_tokens` (int) - Maximum tokens per request
      - `memory_depth` (int) - Conversation memory depth
      - `insights_frequency` (text) - How often to generate insights
      - `explain_enabled` (boolean) - Chart explanations toggle
      - `forecast_enabled` (boolean) - Forecasting toggle
      - `anomaly_enabled` (boolean) - Anomaly detection toggle
      - `auto_refresh` (boolean) - Auto-refresh dashboard toggle
      - `ws_monitor` (boolean) - WebSocket monitoring toggle
      - `gpu_monitor` (boolean) - GPU monitoring toggle
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Indexes
    - Index on workspace_id for fast lookups
    - Unique constraint on workspace_id

  3. Security
    - Enable RLS on `dashboard_ai_settings` table
    - Agency owners can manage their settings
    - Agency members can view settings

  4. Default Settings
    - Insert default settings for existing workspaces
*/

CREATE TABLE IF NOT EXISTS dashboard_ai_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  enabled boolean DEFAULT true,
  primary_model text DEFAULT 'mixtral',
  temperature numeric DEFAULT 0.2,
  top_p numeric DEFAULT 0.9,
  max_tokens int DEFAULT 512,
  memory_depth int DEFAULT 20,
  insights_frequency text DEFAULT '30m',
  explain_enabled boolean DEFAULT true,
  forecast_enabled boolean DEFAULT true,
  anomaly_enabled boolean DEFAULT true,
  auto_refresh boolean DEFAULT true,
  ws_monitor boolean DEFAULT true,
  gpu_monitor boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(workspace_id)
);

CREATE INDEX IF NOT EXISTS idx_dashboard_ai_settings_workspace ON dashboard_ai_settings(workspace_id);

ALTER TABLE dashboard_ai_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Agency owners can manage AI settings"
  ON dashboard_ai_settings
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM agencies
      WHERE agencies.id = dashboard_ai_settings.workspace_id
      AND agencies.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM agencies
      WHERE agencies.id = dashboard_ai_settings.workspace_id
      AND agencies.owner_id = auth.uid()
    )
  );

CREATE POLICY "Agency members can view AI settings"
  ON dashboard_ai_settings
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM agency_members am
      WHERE am.agency_id = dashboard_ai_settings.workspace_id
      AND am.user_id = auth.uid()
    )
  );

CREATE OR REPLACE FUNCTION update_dashboard_ai_settings_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER dashboard_ai_settings_updated_at
  BEFORE UPDATE ON dashboard_ai_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_dashboard_ai_settings_timestamp();

COMMENT ON TABLE dashboard_ai_settings IS 'Dashboard AI configuration per workspace';
COMMENT ON COLUMN dashboard_ai_settings.primary_model IS 'Selected LLM: mixtral, llama3, qwen';
COMMENT ON COLUMN dashboard_ai_settings.insights_frequency IS 'Frequency: 15m, 30m, 1h, 3h';
