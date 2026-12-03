module.exports = (sequelize, DataTypes) => {
  const Post = sequelize.define('Post', {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: '帖子唯一标识'
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: true,
      comment: '帖子标题（可选）'
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: '帖子内容'
    },
    author_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '作者ID'
    },
    game_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      comment: '关联的游戏ID（可选）'
    },
    likes_count: {
      type: DataTypes.INTEGER.UNSIGNED,
      defaultValue: 0,
      comment: '点赞数'
    },
    comments_count: {
      type: DataTypes.INTEGER.UNSIGNED,
      defaultValue: 0,
      comment: '评论数'
    },
    status: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
      comment: '状态：1正常，0删除'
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
    tableName: 'posts',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: true,
  });

  Post.associate = (models) => {
    Post.belongsTo(models.User, { foreignKey: 'author_id', as: 'author' });
    Post.belongsTo(models.Game, { foreignKey: 'game_id', as: 'game' });
    Post.hasMany(models.Comment, { foreignKey: 'post_id', as: 'comments' });
    // 点赞行为通过 UserAction 记录，这里可以用虚拟关联或单独关联
    Post.hasMany(models.UserAction, { foreignKey: 'target_id', constraints: false, scope: { target_type: 'post' }, as: 'likes' });
  };

  return Post;
};