module.exports = (sequelize, DataTypes) => {
  const UserPreference = sequelize.define('UserPreference', {
    user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      references: {
        model: 'users',
        key: 'id'
      },
      comment: '用户ID'
    },
    tag_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      references: {
        model: 'tags',
        key: 'id'
      },
      comment: '标签ID'
    }
  }, {
    tableName: 'user_preferences',
    timestamps: false,
    underscored: true,
  });

  // 关联关系：偏好记录属于某个标签 / 某个用户
  UserPreference.associate = (models) => {
    UserPreference.belongsTo(models.Tag, { foreignKey: 'tag_id', as: 'tag' });
    UserPreference.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return UserPreference;
};