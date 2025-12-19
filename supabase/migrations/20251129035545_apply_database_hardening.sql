/*
  # Apply Database Hardening Recommendations

  This migration applies additional security hardening to the database:
  
  1. Revoke CREATE privilege on public schema from public role
  2. Create dedicated schema for vector extension (prepared for future migration)
  3. Add comments for security documentation

  ## Security Improvements
  - Prevent unprivileged users from creating objects in public schema
  - Document vector extension migration path for future maintenance window
  - Add security audit trail comments
*/

-- 1. Revoke CREATE on public schema from public role
-- This prevents unprivileged users from creating objects in the public schema
REVOKE CREATE ON SCHEMA public FROM public;

-- Grant CREATE back to authenticated users for application tables
-- (Supabase manages this, so we're just documenting the pattern)
COMMENT ON SCHEMA public IS 'Main application schema - CREATE revoked from public role for security';

-- 2. Create dedicated schema for future vector extension migration
-- Note: Moving vector extension requires maintenance window
-- This schema is prepared but not yet used
CREATE SCHEMA IF NOT EXISTS vector_ext AUTHORIZATION postgres;
REVOKE ALL ON SCHEMA vector_ext FROM public;
GRANT USAGE ON SCHEMA vector_ext TO authenticated;

COMMENT ON SCHEMA vector_ext IS 'Dedicated schema for vector extension - to be migrated during maintenance window';

-- 3. Add security comments to critical functions
COMMENT ON FUNCTION public.update_updated_at_column() IS 
  'Trigger function with explicit search_path=public,pg_catalog for security. Uses SECURITY INVOKER.';

COMMENT ON FUNCTION public.update_dashboard_ai_settings_timestamp() IS 
  'Trigger function with explicit search_path=public,pg_catalog for security. Uses SECURITY INVOKER.';

COMMENT ON FUNCTION public.update_chatops_updated_at() IS 
  'Trigger function with explicit search_path=public,pg_catalog for security. Uses SECURITY INVOKER.';

COMMENT ON FUNCTION public.cleanup_old_insights() IS 
  'Maintenance function with explicit search_path=public,pg_catalog for security. Deletes insights older than 90 days.';

COMMENT ON FUNCTION public.search_chatops_memory(vector, uuid, integer, double precision) IS 
  'Vector search function with explicit search_path=public,pg_catalog for security. Uses cosine similarity.';

-- 4. Document vector extension migration plan
COMMENT ON EXTENSION vector IS 
  'Vector extension currently in public schema. Plan to migrate to vector_ext schema during maintenance window for security isolation.';
