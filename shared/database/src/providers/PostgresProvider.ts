/**
 * PostgreSQL Database Provider
 * Direct connection to PostgreSQL without Supabase
 */

import { Pool, PoolClient, QueryResult } from 'pg';
import {
  IDatabase,
  DatabaseConfig,
  QueryOptions,
  WhereClause,
  JoinClause,
  ITransaction,
  OrderByClause,
} from '../interfaces/IDatabase';

export class PostgresProvider implements IDatabase {
  private pool: Pool;

  constructor(config: DatabaseConfig) {
    console.log('🔍 PostgresProvider constructor received config:', {
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
      passwordType: typeof config.password,
      passwordLength: config.password?.length || 0,
      password: config.password ? `***${String(config.password).slice(-3)}` : 'EMPTY',
    });
    
    this.pool = new Pool({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
      password: String(config.password || ''),
      ssl: config.ssl ? { rejectUnauthorized: false } : false,
      max: config.max || 20,
      idleTimeoutMillis: config.idleTimeoutMillis || 30000,
      connectionTimeoutMillis: config.connectionTimeoutMillis || 2000,
    });

    // Handle pool errors
    this.pool.on('error', (err) => {
      console.error('Unexpected error on idle client', err);
    });
  }

  async select<T = any>(table: string, options?: QueryOptions): Promise<T[]> {
    const selectClause = this.buildSelectClause(options?.select);
    let query = `SELECT ${selectClause} FROM "${table}"`;
    const params: any[] = [];
    let paramIndex = 1;

    if (options?.where) {
      const { clause, values } = this.buildWhereClause(options.where, paramIndex);
      query += ` WHERE ${clause}`;
      params.push(...values);
      paramIndex += values.length;
    }

    if (options?.orderBy) {
      const orderClauses = Object.entries(options.orderBy)
        .map(([field, dir]) => `"${field}" ${dir.toUpperCase()}`)
        .join(', ');
      query += ` ORDER BY ${orderClauses}`;
    }

    if (options?.limit) {
      query += ` LIMIT ${options.limit}`;
    }

    if (options?.offset) {
      query += ` OFFSET ${options.offset}`;
    }

    const result = await this.pool.query(query, params);
    return result.rows as T[];
  }

  async selectOne<T = any>(table: string, id: string | number): Promise<T | null> {
    const query = `SELECT * FROM "${table}" WHERE id = $1 LIMIT 1`;
    const result = await this.pool.query(query, [id]);
    return result.rows[0] || null;
  }

  async insert<T = any>(table: string, data: Partial<T>): Promise<T> {
    const fields = Object.keys(data).filter(key => data[key as keyof typeof data] !== undefined);
    const values = fields.map(key => data[key as keyof typeof data]);
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');

    const query = `
      INSERT INTO "${table}" (${fields.map(f => `"${f}"`).join(', ')})
      VALUES (${placeholders})
      RETURNING *
    `;

    const result = await this.pool.query(query, values);
    return result.rows[0] as T;
  }

  async insertMany<T = any>(table: string, data: Partial<T>[]): Promise<T[]> {
    if (data.length === 0) return [];

    const fields = Object.keys(data[0]).filter(key => data[0][key as keyof typeof data[0]] !== undefined);
    const valueClauses: string[] = [];
    const allValues: any[] = [];
    let paramIndex = 1;

    for (const record of data) {
      const values = fields.map(f => record[f as keyof typeof record]);
      const placeholders = values.map(() => `$${paramIndex++}`).join(', ');
      valueClauses.push(`(${placeholders})`);
      allValues.push(...values);
    }

    const query = `
      INSERT INTO "${table}" (${fields.map(f => `"${f}"`).join(', ')})
      VALUES ${valueClauses.join(', ')}
      RETURNING *
    `;

    const result = await this.pool.query(query, allValues);
    return result.rows as T[];
  }

  async update<T = any>(table: string, id: string | number, data: Partial<T>): Promise<T> {
    const fields = Object.keys(data).filter(key => data[key as keyof typeof data] !== undefined);
    const values = fields.map(key => data[key as keyof typeof data]);
    const setClauses = fields.map((f, i) => `"${f}" = $${i + 1}`).join(', ');

    const query = `
      UPDATE "${table}"
      SET ${setClauses}
      WHERE id = $${fields.length + 1}
      RETURNING *
    `;

    const result = await this.pool.query(query, [...values, id]);
    if (result.rows.length === 0) {
      throw new Error(`Record with id ${id} not found in table ${table}`);
    }
    return result.rows[0] as T;
  }

  async updateWhere<T = any>(table: string, where: WhereClause, data: Partial<T>): Promise<T[]> {
    const fields = Object.keys(data).filter(key => data[key as keyof typeof data] !== undefined);
    const values = fields.map(key => data[key as keyof typeof data]);
    const setClauses = fields.map((f, i) => `"${f}" = $${i + 1}`).join(', ');

    const { clause, values: whereValues } = this.buildWhereClause(where, fields.length + 1);

    const query = `
      UPDATE "${table}"
      SET ${setClauses}
      WHERE ${clause}
      RETURNING *
    `;

    const result = await this.pool.query(query, [...values, ...whereValues]);
    return result.rows as T[];
  }

  async delete(table: string, id: string | number): Promise<void> {
    const query = `DELETE FROM "${table}" WHERE id = $1`;
    await this.pool.query(query, [id]);
  }

  async deleteWhere(table: string, where: WhereClause): Promise<number> {
    const { clause, values } = this.buildWhereClause(where);
    const query = `DELETE FROM "${table}" WHERE ${clause}`;
    const result = await this.pool.query(query, values);
    return result.rowCount || 0;
  }

  async where<T = any>(table: string, conditions: WhereClause): Promise<T[]> {
    const { clause, values } = this.buildWhereClause(conditions);
    const query = `SELECT * FROM "${table}" WHERE ${clause}`;
    const result = await this.pool.query(query, values);
    return result.rows as T[];
  }

  async count(table: string, conditions?: WhereClause): Promise<number> {
    let query = `SELECT COUNT(*) as count FROM "${table}"`;
    let params: any[] = [];

    if (conditions) {
      const { clause, values } = this.buildWhereClause(conditions);
      query += ` WHERE ${clause}`;
      params = values;
    }

    const result = await this.pool.query(query, params);
    return parseInt(result.rows[0].count, 10);
  }

  async join<T = any>(table: string, joins: JoinClause[], options?: QueryOptions): Promise<T[]> {
    const selectClause = this.buildSelectClause(options?.select);
    let query = `SELECT ${selectClause} FROM "${table}"`;

    for (const join of joins) {
      query += ` ${join.type} JOIN "${join.table}" ON "${join.on.left}" = "${join.on.right}"`;
    }

    const params: any[] = [];
    let paramIndex = 1;

    if (options?.where) {
      const { clause, values } = this.buildWhereClause(options.where, paramIndex);
      query += ` WHERE ${clause}`;
      params.push(...values);
      paramIndex += values.length;
    }

    if (options?.orderBy) {
      const orderClauses = Object.entries(options.orderBy)
        .map(([field, dir]) => `"${field}" ${dir.toUpperCase()}`)
        .join(', ');
      query += ` ORDER BY ${orderClauses}`;
    }

    if (options?.limit) {
      query += ` LIMIT ${options.limit}`;
    }

    if (options?.offset) {
      query += ` OFFSET ${options.offset}`;
    }

    const result = await this.pool.query(query, params);
    return result.rows as T[];
  }

  async transaction<T = any>(fn: (tx: ITransaction) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');
      const tx = new PostgresTransaction(client);
      const result = await fn(tx);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    const result = await this.pool.query(sql, params);
    return result.rows as T[];
  }

  async queryOne<T = any>(sql: string, params?: any[]): Promise<T | null> {
    const result = await this.pool.query(sql, params);
    return result.rows[0] || null;
  }

  async ping(): Promise<boolean> {
    try {
      await this.pool.query('SELECT 1');
      return true;
    } catch (error) {
      console.error('Database ping failed:', error);
      return false;
    }
  }

  async close(): Promise<void> {
    await this.pool.end();
  }

  // ========== HELPER METHODS ==========

  private buildSelectClause(select?: string | string[]): string {
    if (!select) return '*';
    if (Array.isArray(select)) {
      return select.map(f => f.includes('.') ? f : `"${f}"`).join(', ');
    }
    return select;
  }

  private buildWhereClause(conditions: WhereClause, startIndex = 1): { clause: string; values: any[] } {
    const clauses: string[] = [];
    const values: any[] = [];
    let paramIndex = startIndex;

    for (const [field, value] of Object.entries(conditions)) {
      const fieldName = field.includes('.') ? field : `"${field}"`;

      if (value === null) {
        clauses.push(`${fieldName} IS NULL`);
      } else if (typeof value === 'object' && value !== null) {
        // Advanced operators
        if (value.$eq !== undefined) {
          clauses.push(`${fieldName} = $${paramIndex++}`);
          values.push(value.$eq);
        }
        if (value.$ne !== undefined) {
          clauses.push(`${fieldName} != $${paramIndex++}`);
          values.push(value.$ne);
        }
        if (value.$gt !== undefined) {
          clauses.push(`${fieldName} > $${paramIndex++}`);
          values.push(value.$gt);
        }
        if (value.$gte !== undefined) {
          clauses.push(`${fieldName} >= $${paramIndex++}`);
          values.push(value.$gte);
        }
        if (value.$lt !== undefined) {
          clauses.push(`${fieldName} < $${paramIndex++}`);
          values.push(value.$lt);
        }
        if (value.$lte !== undefined) {
          clauses.push(`${fieldName} <= $${paramIndex++}`);
          values.push(value.$lte);
        }
        if (value.$in !== undefined) {
          clauses.push(`${fieldName} = ANY($${paramIndex++})`);
          values.push(value.$in);
        }
        if (value.$nin !== undefined) {
          clauses.push(`${fieldName} != ALL($${paramIndex++})`);
          values.push(value.$nin);
        }
        if (value.$like !== undefined) {
          clauses.push(`${fieldName} LIKE $${paramIndex++}`);
          values.push(value.$like);
        }
        if (value.$ilike !== undefined) {
          clauses.push(`${fieldName} ILIKE $${paramIndex++}`);
          values.push(value.$ilike);
        }
        if (value.$null !== undefined) {
          clauses.push(value.$null ? `${fieldName} IS NULL` : `${fieldName} IS NOT NULL`);
        }
      } else {
        // Simple equality
        clauses.push(`${fieldName} = $${paramIndex++}`);
        values.push(value);
      }
    }

    return { clause: clauses.join(' AND '), values };
  }
}

class PostgresTransaction implements ITransaction {
  constructor(private client: PoolClient) {}

  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    const result = await this.client.query(sql, params);
    return result.rows as T[];
  }

  async commit(): Promise<void> {
    await this.client.query('COMMIT');
  }

  async rollback(): Promise<void> {
    await this.client.query('ROLLBACK');
  }
}
