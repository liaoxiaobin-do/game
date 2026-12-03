module.exports = (sequelize, DataTypes) => {
  const Game = sequelize.define('Game', {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: '游戏唯一标识'
    },
    title: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: '游戏名称'
    },
    cover_image: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '封面图片URL'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '游戏简介'
    },
    rating: {
      type: DataTypes.DECIMAL(2, 1),
      defaultValue: 0.0,
      comment: '评分(0.0-5.0)'
    },
    download_url: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '下载链接或文件路径'
    },
    uploader_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '上传者(开发者)ID'
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      defaultValue: 'pending',
      allowNull: false,
      comment: '审核状态'
    },
    reviewed_by: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      comment: '审核管理员ID'
    },
    reviewed_at: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '审核时间'
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      comment: '创建时间'
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      comment: '更新时间'
    }
  }, {
    tableName: 'games',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: true,
  });

  Game.associate = (models) => {
    // 游戏属于上传者
    Game.belongsTo(models.User, { foreignKey: 'uploader_id', as: 'uploader' });
    // 游戏属于审核者
    Game.belongsTo(models.User, { foreignKey: 'reviewed_by', as: 'reviewer' });
    // 游戏拥有多个标签（多对多）
    Game.belongsToMany(models.Tag, { through: models.GameTag, foreignKey: 'game_id', otherKey: 'tag_id', as: 'tags' });
    // 游戏拥有多个帖子
    Game.hasMany(models.Post, { foreignKey: 'game_id', as: 'posts' });
    // 游戏被多个用户收藏（多对多）
    Game.belongsToMany(models.User, { through: models.Favorite, foreignKey: 'game_id', otherKey: 'user_id', as: 'favorited_by' });
    // 游戏游玩历史
    Game.hasMany(models.PlayHistory, { foreignKey: 'game_id', as: 'play_histories' });
  };

  return Game;
};