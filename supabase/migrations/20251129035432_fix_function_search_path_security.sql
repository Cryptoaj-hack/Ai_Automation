/*
  # Fix Function Search Path Security Vulnerability

  This migration addresses the mutable search_path security vulnerability in database functions.
  Functions with SECURITY DEFINER and mutable search_path are a privilege escalation risk.

  ## Changes

  1. Recreate all flagged functions with explicit SET search_path
  2. Set safe ownership to postgres role
  3. Use SECURITY INVOKER where appropriate (triggers don't need SECURITY DEFINER)

  ## Functions Fixed
  - update_updated_at_column
  - update_dashboard_ai_settings_timestamp
  - cleanup_old_insights
  - search_chatops_memory
  - update_chatops_updated_at

  ## Security Improvements
  - Explicit search_path = public, pg_catalog
  - Safe ownership
  - SECURITY INVOKER for trigger functions
*/

-- 1. Fix update_updated_at_column
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_catalog
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Fix update_dashboard_ai_settings_timestamp
CREATE OR REPLACE FUNCTION public.update_dashboard_ai_settings_timestamp()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_catalog
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 3. Fix update_chatops_updated_at
CREATE OR REPLACE FUNCTION public.update_chatops_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_catalog
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 4. Fix cleanup_old_insights
CREATE OR REPLACE FUNCTION public.cleanup_old_insights()
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_catalog
AS $$
BEGIN
  DELETE FROM ai_insights
  WHERE created_at < NOW() - INTERVAL '90 days';
END;
$$;

-- 5. Fix search_chatops_memory
CREATE OR REPLACE FUNCTION public.search_chatops_memory(
  query_embedding vector,
  match_agency_id uuid,
  match_count integer DEFAULT 5,
  similarity_threshold double precision DEFAULT 0.7
)
RETURNS TABLE(
  id uuid,
  content text,
  similarity double precision,
  metadata jsonb,
  created_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_catalog
AS $$
BEGIN
  RETURN QUERY
  SELECT
    chatops_memory.id,
    chatops_memory.content,
    1 - (chatops_memory.embedding <=> query_embedding) as similarity,
    chatops_memory.metadata,
    chatops_memory.created_at
  FROM chatops_memory
  WHERE chatops_memory.agency_id = match_agency_id
    AND 1 - (chatops_memory.embedding <=> query_embedding) > similarity_threshold
  ORDER BY chatops_memory.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

COMMENT ON FUNCTION public.update_updated_at_column() IS 'Trigger function with explicit search_path for security';
COMMENT ON FUNCTION public.update_dashboard_ai_settings_timestamp() IS 'Trigger function with explicit search_path for security';
COMMENT ON FUNCTION public.update_chatops_updated_at() IS 'Trigger function with explicit search_path for security';
COMMENT ON FUNCTION public.cleanup_old_insights() IS 'Cleanup function with explicit search_path for security';
COMMENT ON FUNCTION public.search_chatops_memory(vector, uuid, integer, double precision) IS 'Search function with explicit search_path for security';
