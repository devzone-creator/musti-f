const db = require('../models');

async function sync() {
  if (!db || !db.sequelize) {
    console.error('Sequelize not configured (DATABASE_URL missing). Set DATABASE_URL in .env');
    process.exit(1);
  }

  try {
    await db.sequelize.authenticate();
    console.log('Sequelize connected to DB successfully.');
    await db.sequelize.sync({ alter: true });
    console.log('Models synchronized (alter:true).');
    process.exit(0);
  } catch (err) {
    console.error('Sequelize sync error:', err);
    process.exit(1);
  }
}

if (require.main === module) sync();
