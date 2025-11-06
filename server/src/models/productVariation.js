module.exports = (sequelize, DataTypes) => {
  const ProductVariation = sequelize.define('ProductVariation', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    productId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Products',
        key: 'id'
      }
    },
    sku: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    compareAtPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      validate: {
        min: 0
      }
    },
    stockQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    options: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {}
    },
    weight: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    dimensions: {
      type: DataTypes.JSONB,
      allowNull: true
    },
    isDefault: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'deleted'),
      allowNull: false,
      defaultValue: 'active'
    }
  }, {
    timestamps: true,
    paranoid: true,
    indexes: [
      { fields: ['productId'] },
      { fields: ['sku'], unique: true },
      { fields: ['status'] }
    ]
  });

  ProductVariation.associate = (models) => {
    ProductVariation.belongsTo(models.Product, {
      foreignKey: 'productId',
      as: 'product'
    });
  };

  return ProductVariation;
};