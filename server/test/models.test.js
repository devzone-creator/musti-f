const { Sequelize, DataTypes } = require('sequelize');

jest.setTimeout(20000);

describe('Sequelize models (in-memory sqlite)', () => {
  let sequelize;
  let models = {};

  beforeAll(async () => {
    sequelize = new Sequelize('sqlite::memory:', { logging: false });

    // Load model factories and initialize
    models.User = require('../src/models/user')(sequelize, DataTypes);
    models.Product = require('../src/models/product')(sequelize, DataTypes);
    models.ProductVariation = require('../src/models/productVariation')(sequelize, DataTypes);
    models.Category = require('../src/models/category')(sequelize, DataTypes);
    models.Cart = require('../src/models/cart')(sequelize, DataTypes);
    models.CartItem = require('../src/models/cartItem')(sequelize, DataTypes);
    models.Order = require('../src/models/order')(sequelize, DataTypes);
    models.OrderItem = require('../src/models/orderItem')(sequelize, DataTypes);

    // Run any associate functions
    Object.values(models).forEach((m) => {
      if (m && typeof m.associate === 'function') m.associate(models);
    });

    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  test('can create user, product, variation and a cart with items', async () => {
    const user = await models.User.create({ name: 'Tester', email: 'tester@example.com', password: 'pw' });

    const product = await models.Product.create({
      name: 'Test Product',
      slug: 'test-product',
      basePrice: 12.5,
      sku: 'TP-001'
    });

    const variation = await models.ProductVariation.create({
      productId: product.id,
      sku: 'TP-001-S',
      price: 12.5,
      stockQuantity: 5,
      options: { size: 'S' }
    });

    const cart = await models.Cart.create({ userId: user.id });
    const item = await models.CartItem.create({ cartId: cart.id, productId: product.id, variationId: variation.id, quantity: 2, priceAtTime: 12.5 });

    const found = await models.Cart.findOne({ where: { id: cart.id }, include: [{ model: models.CartItem, as: 'items' }] });

    expect(found).not.toBeNull();
    expect(Array.isArray(found.items)).toBe(true);
    expect(found.items.length).toBe(1);
    expect(found.items[0].quantity).toBe(2);
  });
});
