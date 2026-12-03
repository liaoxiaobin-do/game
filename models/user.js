// 导出模型定义函数，接收 sequelize 和 DataTypes
module.exports = (sequelize, DataTypes) => {
  // 定义 User 模型，对应数据库表 users
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: '用户唯一标识'
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: '用户名'
    },
    password_hash: {
      type: DataTypes.STRING(60),
      allowNull: false,
      comment: 'bcrypt哈希密码'
    },
    phone: {
      type: DataTypes.STRING(20),
      unique: {
        name:'uk_phone'
      },
      allowNull: false,
      validate: {
        is: /^1[3-9]\d{9}$/
      },
      comment: '手机号'
    },
    role: {
      type: DataTypes.ENUM('player', 'developer', 'admin', 'user_admin', 'content_admin'),
      defaultValue: 'player',
      allowNull: false,
      comment: '角色：普通用户/开发者/超级管理员/用户管理员/内容管理员'
    },
    status: {
      type: DataTypes.ENUM('normal', 'muted', 'warned', 'banned'),
      defaultValue: 'normal',
      allowNull: false,
      comment: '用户状态：normal正常，muted禁言，warned警告，banned已封禁'
    },
    developer_status: {
      type: DataTypes.ENUM('待审核', '已批准', '已驳回'),
      allowNull: true,
      comment: '开发者账号审核状态'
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
    tableName: 'users',
    timestamps: true,          // 启用 Sequelize 时间戳，但手动映射字段名
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: true,         // 使用下划线命名（自动转换驼峰）
  });

  // 定义关联关系
  User.associate = (models) => {
    // 用户上传的游戏（开发者）
    User.hasMany(models.Game, { foreignKey: 'uploader_id', as: 'games' });
    // 用户审核的游戏（管理员）
    User.hasMany(models.Game, { foreignKey: 'reviewed_by', as: 'reviewed_games' });
    // 用户发表的帖子
    User.hasMany(models.Post, { foreignKey: 'author_id', as: 'posts' });
    // 用户的评论
    User.hasMany(models.Comment, { foreignKey: 'user_id', as: 'comments' });
    // 用户游玩历史
    User.hasMany(models.PlayHistory, { foreignKey: 'user_id', as: 'play_histories' });
    // 用户收藏的游戏
    User.belongsToMany(models.Game, { through: models.Favorite, foreignKey: 'user_id', otherKey: 'game_id', as: 'favorites' });
    // 用户偏好标签
    User.belongsToMany(models.Tag, { through: models.UserPreference, foreignKey: 'user_id', otherKey: 'tag_id', as: 'preferences' });
    // 用户行为日志
    User.hasMany(models.UserAction, { foreignKey: 'user_id', as: 'actions' });
    // 开发者申请（通过关联）
    User.hasOne(models.DeveloperApplication, { foreignKey: 'user_id', as: 'developer_application' });
  };

  return User;
};