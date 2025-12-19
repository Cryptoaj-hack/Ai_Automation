-- PostgreSQL Performance Tuning Configuration
-- Apply these settings to your Supabase/PostgreSQL instance

-- Memory Configuration
-- Set work_mem for complex queries (per operation)
ALTER SYSTEM SET work_mem = '256MB';

-- Set shared_buffers (25% of system RAM)
ALTER SYSTEM SET shared_buffers = '4GB';

-- Set effective_cache_size (50-75% of system RAM)
ALTER SYSTEM SET effective_cache_size = '12GB';

-- Set maintenance_work_mem for VACUUM, CREATE INDEX
ALTER SYSTEM SET maintenance_work_mem = '1GB';

-- WAL Configuration
-- Enable WAL compression for better I/O
ALTER SYSTEM SET wal_compression = 'on';

-- Set checkpoint for better write performance
ALTER SYSTEM SET checkpoint_completion_target = 0.9;
ALTER SYSTEM SET checkpoint_timeout = '15min';

-- Set WAL buffers
ALTER SYSTEM SET wal_buffers = '16MB';

-- Query Planning
-- Set random_page_cost for SSD
ALTER SYSTEM SET random_page_cost = 1.1;

-- Enable parallel query execution
ALTER SYSTEM SET max_parallel_workers_per_gather = 4;
ALTER SYSTEM SET max_parallel_workers = 8;

-- Connection Pooling
-- Set max connections
ALTER SYSTEM SET max_connections = 200;

-- Set statement timeout (30 seconds)
ALTER SYSTEM SET statement_timeout = '30s';

-- Set idle_in_transaction_session_timeout
ALTER SYSTEM SET idle_in_transaction_session_timeout = '10min';

-- Logging
-- Log slow queries (> 1 second)
ALTER SYSTEM SET log_min_duration_statement = 1000;

-- Enable query statistics
ALTER SYSTEM SET track_activities = 'on';
ALTER SYSTEM SET track_counts = 'on';
ALTER SYSTEM SET track_io_timing = 'on';
ALTER SYSTEM SET track_functions = 'all';

-- Autovacuum Tuning
ALTER SYSTEM SET autovacuum_max_workers = 4;
ALTER SYSTEM SET autovacuum_naptime = '30s';
ALTER SYSTEM SET autovacuum_vacuum_scale_factor = 0.05;
ALTER SYSTEM SET autovacuum_analyze_scale_factor = 0.02;

-- Apply configuration
SELECT pg_reload_conf();

-- Create indexes for performance optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_campaigns_workspace_status
  ON campaigns(workspace_id, status) WHERE status IN ('ACTIVE', 'PAUSED');

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ua_metrics_daily_workspace_date
  ON ua_metrics_daily(workspace_id, metric_date DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ab_test_variants_test_active
  ON ab_test_variants(test_id) WHERE is_active = true;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_anomaly_alerts_workspace_unresolved
  ON anomaly_alerts(workspace_id, detected_at DESC) WHERE resolved = false;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_chatops_workspace_recent
  ON chatops_commands(workspace_id, created_at DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_optimization_jobs_recent
  ON optimization_jobs(started_at DESC) WHERE status = 'RUNNING';

-- Analyze tables for better query planning
ANALYZE campaigns;
ANALYZE ua_metrics_daily;
ANALYZE ab_test_variants;
ANALYZE anomaly_alerts;
ANALYZE chatops_commands;
ANALYZE optimization_jobs;
