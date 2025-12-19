/*
  # Add Developer Mode Configuration

  1. New Tables
    - `chatops_config`
      - `id` (uuid, primary key)
      - `config_key` (text, unique)
      - `config_value` (jsonb)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `chatops_config` table
    - Add policy for admin users to manage config

  3. Initial Data
    - Insert default developer mode configuration
*/

CREATE TABLE IF NOT EXISTS chatops_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  config_key text UNIQUE NOT NULL,
  config_value jsonb NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE chatops_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin users can read config"
  ON chatops_config
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  );

CREATE POLICY "Admin users can write config"
  ON chatops_config
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  );

INSERT INTO chatops_config (config_key, config_value)
VALUES (
  'developer_mode',
  '{
    "enabled": false,
    "auto_apply_patches": false,
    "require_approval": true,
    "auto_run_tests": true,
    "allowed_directories": ["services", "apps", "infra", "scripts"],
    "llm_model": "mixtral-8x22b",
    "max_tokens": 2000,
    "temperature": 0.2,
    "log_verbosity": "info"
  }'::jsonb
)
ON CONFLICT (config_key) DO NOTHING;
