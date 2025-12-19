/**
 * Database Module Entry Point
 * Exports all database functionality
 */

export * from './interfaces/IDatabase';
export * from './providers/PostgresProvider';
export * from './services/AuthService';

import { IDatabase, DatabaseConfig } from './interfaces/IDatabase';
import { PostgresProvider } from './providers/PostgresProvider';

/**
 * Create a database connection
 */
export function createDatabase(config: DatabaseConfig): IDatabase {
  return new PostgresProvider(config);
}

/**
 * Create database from environment variables
 */
export function createDatabaseFromEnv(): IDatabase {
  const config: DatabaseConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'ai_ads',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    ssl: process.env.DB_SSL === 'true',
    max: parseInt(process.env.DB_POOL_MAX || '20'),
  };

  return createDatabase(config);
}
