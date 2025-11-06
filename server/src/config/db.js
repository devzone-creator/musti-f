require('dotenv').config();
const { Pool } = require('pg');

// Enhanced database configuration with connection pooling and retry logic
const dbConfig = {
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false,
  max: 10, // Maximum number of clients in the pool
  min: 0, // Allow pool to go to 0 connections when idle
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 10000, // Timeout for connecting to database
  acquireTimeoutMillis: 15000, // Timeout for acquiring a client from pool
  createTimeoutMillis: 10000, // Timeout for creating a new client
  destroyTimeoutMillis: 5000, // Timeout for destroying a client
  reapIntervalMillis: 5000, // Check for idle clients every 5 seconds
  createRetryIntervalMillis: 200, // Retry creating a client every 200ms
};

// Fallback to individual connection parameters if DATABASE_URL is not provided
if (!process.env.DATABASE_URL) {
  dbConfig.host = process.env.DB_HOST || 'localhost';
  dbConfig.port = process.env.DB_PORT || 5432;
  dbConfig.database = process.env.DB_NAME || 'ecommerce';
  dbConfig.user = process.env.DB_USER || 'postgres';
  dbConfig.password = process.env.DB_PASSWORD || '';
  delete dbConfig.connectionString;
}

let pool = null;

if (process.env.DATABASE_URL || (process.env.DB_HOST && process.env.DB_NAME)) {
  pool = new Pool(dbConfig);

  // Handle pool errors
  pool.on('error', (err, client) => {
    console.error('Unexpected error on idle client', err);
  });

  // Handle connection errors
  pool.on('connect', (client) => {
    client.on('error', (err) => {
      console.error('Database client error:', err);
    });
  });

  // Test connection on startup
  pool.connect()
    .then(client => {
      console.log('✅ Database connected successfully');
      client.release();
    })
    .catch(err => {
      console.error('❌ Database connection failed:', err.message);
    });
} else {
  console.warn('Warning: Database configuration not found. Database features will be disabled.');
}

// Connection retry wrapper
const withRetry = async (operation, maxRetries = 3) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      console.error(`Database operation attempt ${attempt} failed:`, error.message);
      
      if (attempt === maxRetries) {
        throw error;
      }
      
      // Wait before retrying (exponential backoff)
      const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  if (pool) {
    console.log('Closing database connections...');
    await pool.end();
  }
  process.exit(0);
});

module.exports = { pool, withRetry };
