const { pool, withRetry } = require('./db');

class DatabaseUtils {
  // Generic find one record
  static async findOne(table, conditions = {}) {
    if (!pool) throw new Error('Database not configured');

    return withRetry(async () => {
      const keys = Object.keys(conditions);
      if (keys.length === 0) {
        const result = await pool.query(`SELECT * FROM ${table} LIMIT 1`);
        return result.rows[0] || null;
      }

      const whereClause = keys.map((key, index) => `${key} = $${index + 1}`).join(' AND ');
      const values = keys.map(key => conditions[key]);
      
      const query = `SELECT * FROM ${table} WHERE ${whereClause} LIMIT 1`;
      const result = await pool.query(query, values);
      return result.rows[0] || null;
    });
  }

  // Generic find multiple records
  static async findMany(table, conditions = {}, options = {}) {
    if (!pool) throw new Error('Database not configured');

    return withRetry(async () => {
      const { limit, offset, orderBy = 'id', orderDirection = 'ASC' } = options;
      const keys = Object.keys(conditions);
      
      let query = `SELECT * FROM ${table}`;
      let values = [];

      if (keys.length > 0) {
        const whereClause = keys.map((key, index) => `${key} = $${index + 1}`).join(' AND ');
        values = keys.map(key => conditions[key]);
        query += ` WHERE ${whereClause}`;
      }

      query += ` ORDER BY ${orderBy} ${orderDirection}`;

      if (limit) {
        query += ` LIMIT $${values.length + 1}`;
        values.push(limit);
      }

      if (offset) {
        query += ` OFFSET $${values.length + 1}`;
        values.push(offset);
      }

      const result = await pool.query(query, values);
      return result.rows;
    });
  }

  // Generic insert record
  static async insert(table, data) {
    if (!pool) throw new Error('Database not configured');

    return withRetry(async () => {
      const keys = Object.keys(data);
      const values = keys.map(key => data[key]);
      const placeholders = keys.map((_, index) => `$${index + 1}`).join(', ');
      const columns = keys.join(', ');

      const query = `INSERT INTO ${table} (${columns}) VALUES (${placeholders}) RETURNING *`;
      const result = await pool.query(query, values);
      return result.rows[0];
    });
  }

  // Generic update record
  static async update(table, data, conditions) {
    if (!pool) throw new Error('Database not configured');

    return withRetry(async () => {
      const dataKeys = Object.keys(data);
      const conditionKeys = Object.keys(conditions);
      
      if (dataKeys.length === 0) {
        throw new Error('No data provided for update');
      }
      
      if (conditionKeys.length === 0) {
        throw new Error('No conditions provided for update');
      }

      const setClause = dataKeys.map((key, index) => `${key} = $${index + 1}`).join(', ');
      const whereClause = conditionKeys.map((key, index) => `${key} = $${dataKeys.length + index + 1}`).join(' AND ');
      
      const values = [
        ...dataKeys.map(key => data[key]),
        ...conditionKeys.map(key => conditions[key])
      ];

      const query = `UPDATE ${table} SET ${setClause} WHERE ${whereClause} RETURNING *`;
      const result = await pool.query(query, values);
      return result.rows[0];
    });
  }

  // Generic delete record
  static async delete(table, conditions) {
    if (!pool) throw new Error('Database not configured');

    return withRetry(async () => {
      const keys = Object.keys(conditions);
      
      if (keys.length === 0) {
        throw new Error('No conditions provided for delete');
      }

      const whereClause = keys.map((key, index) => `${key} = $${index + 1}`).join(' AND ');
      const values = keys.map(key => conditions[key]);

      const query = `DELETE FROM ${table} WHERE ${whereClause} RETURNING *`;
      const result = await pool.query(query, values);
      return result.rows[0];
    });
  }

  // Execute raw query with retry
  static async query(text, params = []) {
    if (!pool) throw new Error('Database not configured');

    return withRetry(async () => {
      const result = await pool.query(text, params);
      return result;
    });
  }

  // Transaction wrapper
  static async transaction(callback) {
    if (!pool) throw new Error('Database not configured');

    return withRetry(async () => {
      const client = await pool.connect();
      
      try {
        await client.query('BEGIN');
        const result = await callback(client);
        await client.query('COMMIT');
        return result;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    });
  }

  // Check if table exists
  static async tableExists(tableName) {
    if (!pool) throw new Error('Database not configured');

    return withRetry(async () => {
      const result = await pool.query(
        `SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = $1
        )`,
        [tableName]
      );
      return result.rows[0].exists;
    });
  }

  // Get table schema
  static async getTableSchema(tableName) {
    if (!pool) throw new Error('Database not configured');

    return withRetry(async () => {
      const result = await pool.query(
        `SELECT column_name, data_type, is_nullable, column_default
         FROM information_schema.columns
         WHERE table_schema = 'public' AND table_name = $1
         ORDER BY ordinal_position`,
        [tableName]
      );
      return result.rows;
    });
  }

  // Count records
  static async count(table, conditions = {}) {
    if (!pool) throw new Error('Database not configured');

    return withRetry(async () => {
      const keys = Object.keys(conditions);
      let query = `SELECT COUNT(*) as count FROM ${table}`;
      let values = [];

      if (keys.length > 0) {
        const whereClause = keys.map((key, index) => `${key} = $${index + 1}`).join(' AND ');
        values = keys.map(key => conditions[key]);
        query += ` WHERE ${whereClause}`;
      }

      const result = await pool.query(query, values);
      return parseInt(result.rows[0].count);
    });
  }

  // Paginated find
  static async findPaginated(table, conditions = {}, page = 1, limit = 10, orderBy = 'id', orderDirection = 'ASC') {
    if (!pool) throw new Error('Database not configured');

    const offset = (page - 1) * limit;
    
    const [records, total] = await Promise.all([
      this.findMany(table, conditions, { limit, offset, orderBy, orderDirection }),
      this.count(table, conditions)
    ]);

    return {
      records,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  // Bulk insert
  static async bulkInsert(table, records) {
    if (!pool) throw new Error('Database not configured');
    if (!records || records.length === 0) return [];

    return withRetry(async () => {
      const keys = Object.keys(records[0]);
      const columns = keys.join(', ');
      
      const valueRows = records.map((record, recordIndex) => {
        const recordValues = keys.map((key, keyIndex) => {
          const paramIndex = recordIndex * keys.length + keyIndex + 1;
          return `$${paramIndex}`;
        });
        return `(${recordValues.join(', ')})`;
      });

      const allValues = records.flatMap(record => keys.map(key => record[key]));
      
      const query = `INSERT INTO ${table} (${columns}) VALUES ${valueRows.join(', ')} RETURNING *`;
      const result = await pool.query(query, allValues);
      return result.rows;
    });
  }

  // Check database health
  static async healthCheck() {
    if (!pool) return { healthy: false, error: 'Database not configured' };

    try {
      const start = Date.now();
      await pool.query('SELECT 1');
      const responseTime = Date.now() - start;
      
      return {
        healthy: true,
        responseTime,
        connections: {
          total: pool.totalCount,
          idle: pool.idleCount,
          waiting: pool.waitingCount
        }
      };
    } catch (error) {
      return {
        healthy: false,
        error: error.message
      };
    }
  }
}

module.exports = DatabaseUtils;