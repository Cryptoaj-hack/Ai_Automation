/**
 * Database Interface
 * Core abstraction for database operations
 */

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  ssl?: boolean;
  max?: number; // Max connections in pool
  idleTimeoutMillis?: number;
  connectionTimeoutMillis?: number;
}

export interface QueryOptions {
  select?: string | string[];
  where?: WhereClause;
  orderBy?: OrderByClause;
  limit?: number;
  offset?: number;
}

export interface WhereClause {
  [field: string]: any | {
    $eq?: any;
    $ne?: any;
    $gt?: any;
    $gte?: any;
    $lt?: any;
    $lte?: any;
    $in?: any[];
    $nin?: any[];
    $like?: string;
    $ilike?: string;
    $null?: boolean;
  };
}

export interface OrderByClause {
  [field: string]: 'ASC' | 'DESC' | 'asc' | 'desc';
}

export interface JoinClause {
  table: string;
  type: 'INNER' | 'LEFT' | 'RIGHT' | 'FULL';
  on: {
    left: string;
    right: string;
  };
}

export interface ITransaction {
  query<T = any>(sql: string, params?: any[]): Promise<T[]>;
  commit(): Promise<void>;
  rollback(): Promise<void>;
}

export interface IDatabase {
  // ========== CRUD OPERATIONS ==========
  
  /**
   * Select multiple records from a table
   */
  select<T = any>(table: string, options?: QueryOptions): Promise<T[]>;
  
  /**
   * Select a single record by ID
   */
  selectOne<T = any>(table: string, id: string | number): Promise<T | null>;
  
  /**
   * Insert a new record
   */
  insert<T = any>(table: string, data: Partial<T>): Promise<T>;
  
  /**
   * Insert multiple records
   */
  insertMany<T = any>(table: string, data: Partial<T>[]): Promise<T[]>;
  
  /**
   * Update a record by ID
   */
  update<T = any>(table: string, id: string | number, data: Partial<T>): Promise<T>;
  
  /**
   * Update multiple records matching conditions
   */
  updateWhere<T = any>(table: string, where: WhereClause, data: Partial<T>): Promise<T[]>;
  
  /**
   * Delete a record by ID
   */
  delete(table: string, id: string | number): Promise<void>;
  
  /**
   * Delete multiple records matching conditions
   */
  deleteWhere(table: string, where: WhereClause): Promise<number>;
  
  // ========== ADVANCED QUERIES ==========
  
  /**
   * Query with WHERE conditions
   */
  where<T = any>(table: string, conditions: WhereClause): Promise<T[]>;
  
  /**
   * Count records matching conditions
   */
  count(table: string, conditions?: WhereClause): Promise<number>;
  
  /**
   * Execute a JOIN query
   */
  join<T = any>(table: string, joins: JoinClause[], options?: QueryOptions): Promise<T[]>;
  
  // ========== TRANSACTIONS ==========
  
  /**
   * Execute multiple operations in a transaction
   */
  transaction<T = any>(fn: (tx: ITransaction) => Promise<T>): Promise<T>;
  
  // ========== RAW QUERIES ==========
  
  /**
   * Execute a raw SQL query
   */
  query<T = any>(sql: string, params?: any[]): Promise<T[]>;
  
  /**
   * Execute a raw SQL query and return single result
   */
  queryOne<T = any>(sql: string, params?: any[]): Promise<T | null>;
  
  // ========== CONNECTION ==========
  
  /**
   * Test database connection
   */
  ping(): Promise<boolean>;
  
  /**
   * Close database connection
   */
  close(): Promise<void>;
}
