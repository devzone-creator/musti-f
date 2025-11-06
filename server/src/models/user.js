module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: { type: DataTypes.STRING },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING },
    role: { type: DataTypes.ENUM('guest','user','admin'), defaultValue: 'user' },
    avatar: { type: DataTypes.STRING },
    phone: { type: DataTypes.STRING },
    isEmailVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
    status: { type: DataTypes.ENUM('active','suspended'), defaultValue: 'active' },
  }, {
    tableName: 'users',
    underscored: false,
  });

  return User;
};
