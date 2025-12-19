/*
  # Multi-Language Campaign Generator (Feature 2)

  1. New Tables
    - `ml_languages` - Supported languages and configurations
    - `ml_campaign_variants` - Generated campaign variants per language
    - `ml_generation_logs` - Generation history and performance
    - `ml_cultural_insights` - Cultural context and sensitivities
    - `ml_translation_cache` - Cache for translations
    - `ml_quality_scores` - Quality ratings for generated content

  2. Security
    - Enable RLS on all tables
    - Workspace-scoped access policies

  3. Features
    - 50+ language support
    - Cultural context awareness
    - Transcreation (not just translation)
    - Quality scoring
    - A/B testing integration
    - Performance tracking per language
*/

-- Supported Languages Table
CREATE TABLE IF NOT EXISTS ml_languages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  native_name TEXT NOT NULL,
  script TEXT,
  direction TEXT DEFAULT 'ltr' CHECK (direction IN ('ltr', 'rtl')),
  region TEXT,
  population BIGINT,
  internet_users BIGINT,
  enabled BOOLEAN DEFAULT true,
  ai_model_support JSONB DEFAULT '{
    "openai": true,
    "claude": true,
    "gemini": true
  }'::jsonb,
  cultural_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ml_languages_code ON ml_languages(code);
CREATE INDEX IF NOT EXISTS idx_ml_languages_enabled ON ml_languages(enabled);

-- Campaign Variants Table
CREATE TABLE IF NOT EXISTS ml_campaign_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  parent_variant_id UUID,
  language_code TEXT NOT NULL,
  name TEXT NOT NULL,
  headline TEXT,
  description TEXT,
  body_text TEXT,
  cta_text TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  generation_method TEXT CHECK (generation_method IN ('AI', 'MANUAL', 'HYBRID')),
  ai_model TEXT,
  ai_prompt TEXT,
  quality_score DECIMAL(5,2) CHECK (quality_score >= 0 AND quality_score <= 100),
  cultural_appropriateness_score DECIMAL(5,2),
  readability_score DECIMAL(5,2),
  engagement_prediction DECIMAL(5,2),
  status TEXT DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'REVIEW', 'APPROVED', 'ACTIVE', 'PAUSED', 'ARCHIVED')),
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMPTZ,
  performance_data JSONB DEFAULT '{}'::jsonb,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ml_variants_workspace ON ml_campaign_variants(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ml_variants_campaign ON ml_campaign_variants(campaign_id);
CREATE INDEX IF NOT EXISTS idx_ml_variants_language ON ml_campaign_variants(language_code);
CREATE INDEX IF NOT EXISTS idx_ml_variants_status ON ml_campaign_variants(status);
CREATE INDEX IF NOT EXISTS idx_ml_variants_quality ON ml_campaign_variants(quality_score DESC);

-- Generation Logs Table
CREATE TABLE IF NOT EXISTS ml_generation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES ml_campaign_variants(id) ON DELETE CASCADE,
  source_language TEXT NOT NULL,
  target_language TEXT NOT NULL,
  input_text TEXT NOT NULL,
  generated_text TEXT,
  ai_model TEXT NOT NULL,
  ai_provider TEXT NOT NULL,
  generation_time_ms INTEGER,
  token_count INTEGER,
  cost_usd DECIMAL(10,4),
  quality_score DECIMAL(5,2),
  cultural_score DECIMAL(5,2),
  success BOOLEAN DEFAULT true,
  error_message TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ml_logs_workspace ON ml_generation_logs(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ml_logs_variant ON ml_generation_logs(variant_id);
CREATE INDEX IF NOT EXISTS idx_ml_logs_created ON ml_generation_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ml_logs_success ON ml_generation_logs(success);

-- Cultural Insights Table
CREATE TABLE IF NOT EXISTS ml_cultural_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  language_code TEXT NOT NULL,
  region TEXT,
  category TEXT NOT NULL CHECK (category IN ('HOLIDAYS', 'TABOOS', 'SENSITIVITIES', 'PREFERENCES', 'FORMALITY', 'HUMOR', 'COLORS', 'SYMBOLS')),
  insight_key TEXT NOT NULL,
  insight_value JSONB NOT NULL,
  description TEXT,
  severity TEXT CHECK (severity IN ('INFO', 'WARNING', 'CRITICAL')),
  examples JSONB DEFAULT '[]'::jsonb,
  sources TEXT[],
  confidence_score DECIMAL(5,2) CHECK (confidence_score >= 0 AND confidence_score <= 100),
  last_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(language_code, category, insight_key)
);

CREATE INDEX IF NOT EXISTS idx_ml_insights_language ON ml_cultural_insights(language_code);
CREATE INDEX IF NOT EXISTS idx_ml_insights_category ON ml_cultural_insights(category);
CREATE INDEX IF NOT EXISTS idx_ml_insights_severity ON ml_cultural_insights(severity);

-- Translation Cache Table
CREATE TABLE IF NOT EXISTS ml_translation_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_text_hash TEXT NOT NULL,
  source_language TEXT NOT NULL,
  target_language TEXT NOT NULL,
  translated_text TEXT NOT NULL,
  ai_model TEXT NOT NULL,
  quality_score DECIMAL(5,2),
  hit_count INTEGER DEFAULT 1,
  last_accessed_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(source_text_hash, source_language, target_language, ai_model)
);

CREATE INDEX IF NOT EXISTS idx_ml_cache_hash ON ml_translation_cache(source_text_hash);
CREATE INDEX IF NOT EXISTS idx_ml_cache_languages ON ml_translation_cache(source_language, target_language);
CREATE INDEX IF NOT EXISTS idx_ml_cache_accessed ON ml_translation_cache(last_accessed_at DESC);

-- Quality Scores Table
CREATE TABLE IF NOT EXISTS ml_quality_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL REFERENCES ml_campaign_variants(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  language_code TEXT NOT NULL,
  overall_score DECIMAL(5,2) CHECK (overall_score >= 0 AND overall_score <= 100),
  fluency_score DECIMAL(5,2),
  accuracy_score DECIMAL(5,2),
  cultural_score DECIMAL(5,2),
  engagement_score DECIMAL(5,2),
  clarity_score DECIMAL(5,2),
  tone_score DECIMAL(5,2),
  grammar_score DECIMAL(5,2),
  scoring_method TEXT CHECK (scoring_method IN ('AI', 'HUMAN', 'HYBRID')),
  reviewer_notes TEXT,
  improvement_suggestions JSONB DEFAULT '[]'::jsonb,
  scored_by UUID REFERENCES users(id),
  scored_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ml_quality_variant ON ml_quality_scores(variant_id);
CREATE INDEX IF NOT EXISTS idx_ml_quality_workspace ON ml_quality_scores(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ml_quality_language ON ml_quality_scores(language_code);
CREATE INDEX IF NOT EXISTS idx_ml_quality_overall ON ml_quality_scores(overall_score DESC);

-- Enable RLS
ALTER TABLE ml_languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ml_campaign_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE ml_generation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ml_cultural_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE ml_translation_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE ml_quality_scores ENABLE ROW LEVEL SECURITY;

-- RLS Policies for ml_languages (Public Read)
CREATE POLICY "Anyone can view enabled languages"
  ON ml_languages FOR SELECT
  TO authenticated
  USING (enabled = true);

-- RLS Policies for ml_campaign_variants
CREATE POLICY "Users can view workspace variants"
  ON ml_campaign_variants FOR SELECT
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create variants"
  ON ml_campaign_variants FOR INSERT
  TO authenticated
  WITH CHECK (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update workspace variants"
  ON ml_campaign_variants FOR UPDATE
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete workspace variants"
  ON ml_campaign_variants FOR DELETE
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for ml_generation_logs
CREATE POLICY "Users can view workspace logs"
  ON ml_generation_logs FOR SELECT
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for ml_cultural_insights (Public Read)
CREATE POLICY "Anyone can view cultural insights"
  ON ml_cultural_insights FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for ml_translation_cache (Public Read/Write for efficiency)
CREATE POLICY "Anyone can read translation cache"
  ON ml_translation_cache FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anyone can write translation cache"
  ON ml_translation_cache FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- RLS Policies for ml_quality_scores
CREATE POLICY "Users can view workspace quality scores"
  ON ml_quality_scores FOR SELECT
  TO authenticated
  USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create quality scores"
  ON ml_quality_scores FOR INSERT
  TO authenticated
  WITH CHECK (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    )
  );

-- Seed Languages Data
INSERT INTO ml_languages (code, name, native_name, script, direction, region, population, internet_users) VALUES
('en', 'English', 'English', 'Latin', 'ltr', 'Global', 1500000000, 1100000000),
('zh', 'Chinese', '中文', 'Han', 'ltr', 'Asia', 1300000000, 850000000),
('hi', 'Hindi', 'हिन्दी', 'Devanagari', 'ltr', 'Asia', 600000000, 450000000),
('es', 'Spanish', 'Español', 'Latin', 'ltr', 'Americas/Europe', 500000000, 350000000),
('ar', 'Arabic', 'العربية', 'Arabic', 'rtl', 'Middle East', 420000000, 200000000),
('bn', 'Bengali', 'বাংলা', 'Bengali', 'ltr', 'Asia', 270000000, 150000000),
('pt', 'Portuguese', 'Português', 'Latin', 'ltr', 'Americas/Europe', 260000000, 170000000),
('ru', 'Russian', 'Русский', 'Cyrillic', 'ltr', 'Europe/Asia', 260000000, 120000000),
('ja', 'Japanese', '日本語', 'Kanji/Hiragana/Katakana', 'ltr', 'Asia', 125000000, 118000000),
('pa', 'Punjabi', 'ਪੰਜਾਬੀ', 'Gurmukhi', 'ltr', 'Asia', 120000000, 50000000),
('de', 'German', 'Deutsch', 'Latin', 'ltr', 'Europe', 95000000, 92000000),
('jv', 'Javanese', 'ꦧꦱꦗꦮ', 'Javanese/Latin', 'ltr', 'Asia', 85000000, 30000000),
('ko', 'Korean', '한국어', 'Hangul', 'ltr', 'Asia', 80000000, 78000000),
('fr', 'French', 'Français', 'Latin', 'ltr', 'Europe/Africa', 280000000, 150000000),
('te', 'Telugu', 'తెలుగు', 'Telugu', 'ltr', 'Asia', 95000000, 40000000),
('mr', 'Marathi', 'मराठी', 'Devanagari', 'ltr', 'Asia', 95000000, 35000000),
('tr', 'Turkish', 'Türkçe', 'Latin', 'ltr', 'Europe/Asia', 85000000, 70000000),
('ta', 'Tamil', 'தமிழ்', 'Tamil', 'ltr', 'Asia', 85000000, 40000000),
('vi', 'Vietnamese', 'Tiếng Việt', 'Latin', 'ltr', 'Asia', 85000000, 65000000),
('ur', 'Urdu', 'اردو', 'Arabic', 'rtl', 'Asia', 70000000, 30000000),
('it', 'Italian', 'Italiano', 'Latin', 'ltr', 'Europe', 65000000, 60000000),
('th', 'Thai', 'ไทย', 'Thai', 'ltr', 'Asia', 60000000, 50000000),
('gu', 'Gujarati', 'ગુજરાતી', 'Gujarati', 'ltr', 'Asia', 60000000, 25000000),
('pl', 'Polish', 'Polski', 'Latin', 'ltr', 'Europe', 50000000, 48000000),
('uk', 'Ukrainian', 'Українська', 'Cyrillic', 'ltr', 'Europe', 45000000, 35000000),
('ml', 'Malayalam', 'മലയാളം', 'Malayalam', 'ltr', 'Asia', 38000000, 20000000),
('kn', 'Kannada', 'ಕನ್ನಡ', 'Kannada', 'ltr', 'Asia', 45000000, 20000000),
('my', 'Burmese', 'မြန်မာဘာသာ', 'Myanmar', 'ltr', 'Asia', 35000000, 15000000),
('ro', 'Romanian', 'Română', 'Latin', 'ltr', 'Europe', 26000000, 24000000),
('nl', 'Dutch', 'Nederlands', 'Latin', 'ltr', 'Europe', 25000000, 24000000),
('sv', 'Swedish', 'Svenska', 'Latin', 'ltr', 'Europe', 13000000, 12500000),
('el', 'Greek', 'Ελληνικά', 'Greek', 'ltr', 'Europe', 13000000, 12000000),
('cs', 'Czech', 'Čeština', 'Latin', 'ltr', 'Europe', 13000000, 12000000),
('hu', 'Hungarian', 'Magyar', 'Latin', 'ltr', 'Europe', 13000000, 12000000),
('fi', 'Finnish', 'Suomi', 'Latin', 'ltr', 'Europe', 5500000, 5400000),
('da', 'Danish', 'Dansk', 'Latin', 'ltr', 'Europe', 6000000, 5800000),
('no', 'Norwegian', 'Norsk', 'Latin', 'ltr', 'Europe', 5500000, 5400000),
('he', 'Hebrew', 'עברית', 'Hebrew', 'rtl', 'Middle East', 9000000, 8500000),
('id', 'Indonesian', 'Bahasa Indonesia', 'Latin', 'ltr', 'Asia', 200000000, 150000000),
('ms', 'Malay', 'Bahasa Melayu', 'Latin', 'ltr', 'Asia', 80000000, 45000000),
('fa', 'Persian', 'فارسی', 'Arabic', 'rtl', 'Middle East', 70000000, 50000000),
('sw', 'Swahili', 'Kiswahili', 'Latin', 'ltr', 'Africa', 20000000, 10000000),
('af', 'Afrikaans', 'Afrikaans', 'Latin', 'ltr', 'Africa', 7000000, 6500000),
('am', 'Amharic', 'አማርኛ', 'Ethiopic', 'ltr', 'Africa', 25000000, 10000000),
('az', 'Azerbaijani', 'Azərbaycanca', 'Latin', 'ltr', 'Asia', 10000000, 8000000),
('bg', 'Bulgarian', 'Български', 'Cyrillic', 'ltr', 'Europe', 7000000, 6800000),
('ca', 'Catalan', 'Català', 'Latin', 'ltr', 'Europe', 10000000, 9500000),
('hr', 'Croatian', 'Hrvatski', 'Latin', 'ltr', 'Europe', 5000000, 4800000),
('sr', 'Serbian', 'Српски', 'Cyrillic', 'ltr', 'Europe', 12000000, 10000000),
('sk', 'Slovak', 'Slovenčina', 'Latin', 'ltr', 'Europe', 5500000, 5300000)
ON CONFLICT (code) DO NOTHING;

-- Functions for ML operations
CREATE OR REPLACE FUNCTION calculate_variant_quality_score(p_variant_id UUID)
RETURNS DECIMAL AS $$
DECLARE
  v_quality_score DECIMAL;
BEGIN
  SELECT AVG(overall_score)
  INTO v_quality_score
  FROM ml_quality_scores
  WHERE variant_id = p_variant_id;
  
  RETURN COALESCE(v_quality_score, 0);
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION get_cultural_warnings(p_language_code TEXT, p_content TEXT)
RETURNS JSONB AS $$
DECLARE
  v_warnings JSONB;
BEGIN
  SELECT jsonb_agg(
    jsonb_build_object(
      'category', category,
      'severity', severity,
      'description', description
    )
  )
  INTO v_warnings
  FROM ml_cultural_insights
  WHERE language_code = p_language_code
    AND severity IN ('WARNING', 'CRITICAL');
  
  RETURN COALESCE(v_warnings, '[]'::jsonb);
END;
$$ LANGUAGE plpgsql;
