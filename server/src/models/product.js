module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define('Product', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: { type: DataTypes.STRING, allowNull: false },
    slug: { type: DataTypes.STRING, unique: true },
    shortDescription: { type: DataTypes.STRING },
    description: { type: DataTypes.TEXT },
    basePrice: { type: DataTypes.DECIMAL(12,2), defaultValue: 0 },
    salePrice: { type: DataTypes.DECIMAL(12,2), allowNull: true },
    discount: { type: DataTypes.INTEGER, allowNull: true },
    currency: { type: DataTypes.STRING, defaultValue: 'USD' },
    images: { type: DataTypes.JSONB, defaultValue: [] },
    hasVariations: { type: DataTypes.BOOLEAN, defaultValue: false },
    variations: { type: DataTypes.JSONB, allowNull: true },
    stock: { type: DataTypes.INTEGER, defaultValue: 0 },
    sku: { type: DataTypes.STRING, unique: true, allowNull: true },
    isFeatured: { type: DataTypes.BOOLEAN, defaultValue: false },
    isNewArrival: { type: DataTypes.BOOLEAN, defaultValue: false },
    viewCount: { type: DataTypes.INTEGER, defaultValue: 0 },
    soldCount: { type: DataTypes.INTEGER, defaultValue: 0 },
    rating: { type: DataTypes.DECIMAL(3,2), defaultValue: 0 },
    reviewCount: { type: DataTypes.INTEGER, defaultValue: 0 },
    metaTitle: { type: DataTypes.STRING },
    metaDescription: { type: DataTypes.STRING },
    status: { type: DataTypes.ENUM('active','draft','out_of_stock','discontinued'), defaultValue: 'active' }
  }, {
    tableName: 'products',
    underscored: false,
  });

  return Product;
};
