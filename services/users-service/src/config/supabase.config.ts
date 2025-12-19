// Database configuration - migrated from Supabase to PostgreSQL
import { createDatabase, DatabaseConfig } from '@ai-ads/database';

// Ensure password is loaded as a string
const dbPassword = process.env.DB_PASSWORD || '';
if (!dbPassword) {
  console.error('⚠️  WARNING: DB_PASSWORD is not set!');
}

// Create database instance with explicit config to ensure env vars are read at runtime
const config: DatabaseConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'ai_ads',
  user: process.env.DB_USER || 'postgres',
  password: String(dbPassword),
  ssl: process.env.DB_SSL === 'true',
  max: parseInt(process.env.DB_POOL_MAX || '20'),
};

console.log('🔌 Database config:', {
  host: config.host,
  port: config.port,
  database: config.database,
  user: config.user,
  password: config.password ? `***${config.password.slice(-3)}` : 'EMPTY',
  passwordLength: config.password ? config.password.length : 0,
  passwordType: typeof config.password,
});

export const db = createDatabase(config);

// Export for backward compatibility (will be removed in future)
// Services should use 'db' directly instead of 'supabase'
export const supabase = null; // Deprecated - use db instead
