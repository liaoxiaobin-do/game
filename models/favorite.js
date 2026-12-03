module.exports = (sequelize, DataTypes) => {
  const Favorite = sequelize.define('Favorite', {
    user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      references: {
        model: 'users',
        key: 'id'
      },
      comment: '用户ID'
    },
    game_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      references: {
        model: 'games',
        key: 'id'
      },
      comment: '游戏ID'
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      comment: '收藏时间'
    }
  }, {
    tableName: 'favorites',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    underscored: true,
  });

  // 关联关系：收藏记录属于某个游戏 / 某个用户
  Favorite.associate = (models) => {
    Favorite.belongsTo(models.Game, { foreignKey: 'game_id', as: 'game' });
    Favorite.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return Favorite;
};