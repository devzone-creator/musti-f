module.exports = (sequelize, DataTypes) => {
  const Category = sequelize.define('Category', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    parentId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'Categories',
        key: 'id'
      }
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    slug: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    image: {
      type: DataTypes.STRING,
      allowNull: true
    },
    metaTitle: {
      type: DataTypes.STRING,
      allowNull: true
    },
    metaDescription: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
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
      { fields: ['parentId'] },
      { fields: ['slug'], unique: true },
      { fields: ['status'] },
      { fields: ['sortOrder'] }
    ]
  });

  Category.associate = (models) => {
    Category.belongsTo(Category, {
      foreignKey: 'parentId',
      as: 'parent'
    });
    Category.hasMany(Category, {
      foreignKey: 'parentId',
      as: 'children'
    });
    Category.belongsToMany(models.Product, {
      through: 'ProductCategories',
      foreignKey: 'categoryId',
      otherKey: 'productId',
      as: 'products'
    });
  };

  return Category;
};