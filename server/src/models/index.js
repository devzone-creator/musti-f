const { Sequelize, DataTypes } = require('sequelize');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL || null;

if (!connectionString) {
  console.warn('No DATABASE_URL found in .env — Sequelize disabled. Set DATABASE_URL to use Sequelize models.');
}

// Detect if we should enable SSL (Neon/Heroku-style)
const useSsl = connectionString && !/localhost|127\.0\.0\.1/.test(connectionString);

const sequelize = connectionString
  ? new Sequelize(connectionString, {
      dialect: 'postgres',
      protocol: 'postgres',
      logging: false,
      dialectOptions: useSsl
        ? {
            ssl: {
              require: true,
              rejectUnauthorized: false,
            },
          }
        : {},
    })
  : null;

const db = { sequelize, Sequelize };

// Import models
if (sequelize) {
  db.User = require('./user')(sequelize, DataTypes);
  db.Product = require('./product')(sequelize, DataTypes);
  db.ProductVariation = require('./productVariation')(sequelize, DataTypes);
  db.Category = require('./category')(sequelize, DataTypes);
  db.Cart = require('./cart')(sequelize, DataTypes);
  db.CartItem = require('./cartItem')(sequelize, DataTypes);
  db.Order = require('./order')(sequelize, DataTypes);
  db.OrderItem = require('./orderItem')(sequelize, DataTypes);

  // Run associations for each model
  Object.values(db)
    .filter(model => typeof model.associate === 'function')
    .forEach(model => model.associate(db));
}

module.exports = db;