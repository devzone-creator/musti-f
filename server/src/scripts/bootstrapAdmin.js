require('dotenv').config();
const bcrypt = require('bcrypt');
const pool = require('../config/db');

async function bootstrap() {
  if (!pool) {
    console.log('No DATABASE_URL configured — cannot bootstrap admin.');
    process.exit(1);
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    console.log('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env to create an admin user.');
    process.exit(1);
  }

  try {
    const res = await pool.query('SELECT id FROM users WHERE role = $1 LIMIT 1', ['admin']);
    if (res.rows.length > 0) {
      console.log('Admin user already exists.');
      process.exit(0);
    }

    const hashed = await bcrypt.hash(adminPassword, 10);
    const insert = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING id, email',
      ['Administrator', adminEmail, hashed, 'admin']
    );
    console.log('Admin user created:', insert.rows[0]);
    process.exit(0);
  } catch (err) {
    console.error('Error creating admin user:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  bootstrap();
}

module.exports = bootstrap;