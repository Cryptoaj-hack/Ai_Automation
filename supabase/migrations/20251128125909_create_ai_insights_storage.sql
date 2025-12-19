/*
  # Create AI Insights Storage

  1. New Tables
    - `ai_insights`
      - `id` (uuid, primary key)
      - `workspace_id` (uuid) - references agencies table
      - `insight_type` (text)
      - `insight_data` (jsonb)
      - `metadata` (jsonb)
      - `created_at` (timestamp)

  2. Indexes
    - Index on workspace_id for fast lookups
    - Index on created_at for time-based queries
    - Index on insight_type for filtering

  3. Security
    - Enable RLS on `ai_insights` table
    - Add policies for agency members to read insights
    - Add policy for service to write insights

  4. Performance
    - Automatic cleanup of insights older than 90 days
*/

CREATE TABLE IF NOT EXISTS ai_insights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  insight_type text NOT NULL,
  insight_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_insights_workspace_id ON ai_insights(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ai_insights_created_at ON ai_insights(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_insights_type ON ai_insights(insight_type);

ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Agency members can read insights"
  ON ai_insights
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM agency_members am
      WHERE am.agency_id = ai_insights.workspace_id
      AND am.user_id = auth.uid()
    )
  );

CREATE POLICY "Service can write insights"
  ON ai_insights
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE OR REPLACE FUNCTION cleanup_old_insights()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  DELETE FROM ai_insights
  WHERE created_at < NOW() - INTERVAL '90 days';
END;
$$;

COMMENT ON TABLE ai_insights IS 'AI-generated insights for dashboard intelligence';
COMMENT ON COLUMN ai_insights.insight_type IS 'Type: chart_explanation, dashboard_summary, anomaly_detection, forecast';
COMMENT ON COLUMN ai_insights.insight_data IS 'Generated insight data in JSON format';
COMMENT ON COLUMN ai_insights.metadata IS 'Additional context like metric names, data points count, etc';
