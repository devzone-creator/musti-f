module.exports = (sequelize, DataTypes) => {
  const CartItem = sequelize.define('CartItem', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    cartId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Carts',
        key: 'id'
      }
    },
    productId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Products',
        key: 'id'
      }
    },
    variationId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'ProductVariations',
        key: 'id'
      }
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1
      }
    },
    priceAtTime: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('active', 'saved_for_later'),
      allowNull: false,
      defaultValue: 'active'
    }
  }, {
    timestamps: true,
    paranoid: true,
    indexes: [
      { fields: ['cartId'] },
      { fields: ['productId'] },
      { fields: ['variationId'] },
      { fields: ['status'] }
    ]
  });

  CartItem.associate = (models) => {
    CartItem.belongsTo(models.Cart, {
      foreignKey: 'cartId',
      as: 'cart'
    });
    CartItem.belongsTo(models.Product, {
      foreignKey: 'productId',
      as: 'product'
    });
    CartItem.belongsTo(models.ProductVariation, {
      foreignKey: 'variationId',
      as: 'variation'
    });
  };

  return CartItem;
};