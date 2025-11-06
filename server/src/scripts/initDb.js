const { pool } = require('../config/db');
const createTables = require('./createTables');

async function initDb() {
  if (!pool) {
    console.log('⚠️  Skipping DB init because database is not configured.');
    return;
  }

  try {
    console.log('🔄 Initializing database...');
    
    // Create enhanced tables
    await createTables();
    
    // Keep legacy tables for backward compatibility
    await pool.query(`
      CREATE TABLE IF NOT EXISTS logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        action TEXT NOT NULL,
        metadata JSONB,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
        stripe_payment_id TEXT,
        amount NUMERIC(12,2) DEFAULT 0,
        status TEXT DEFAULT 'pending',
        metadata JSONB,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    console.log('✅ Database initialization completed successfully');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    throw error;
  }
}

// Allow running this script directly
if (require.main === module) {
  initDb()
    .then(() => {
      console.log('✅ Database initialization script completed');
      process.exit(0);
    })
    .catch((err) => { 
      console.error('❌ Database initialization script failed:', err); 
      process.exit(1); 
    });
}

module.exports = initDb;
