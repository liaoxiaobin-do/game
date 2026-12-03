module.exports = (sequelize, DataTypes) => {
  const UserAction = sequelize.define('UserAction', {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: '行为唯一标识'
    },
    user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '用户ID'
    },
    action_type: {
      type: DataTypes.ENUM('view', 'download', 'comment', 'favorite', 'like'),
      allowNull: false,
      comment: '行为类型'
    },
    target_type: {
      type: DataTypes.ENUM('game', 'post', 'comment'),
      allowNull: false,
      comment: '目标类型（游戏/帖子/评论）'
    },
    target_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '目标ID'
    },
    status: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
      allowNull: false,
      comment: '状态：1有效，0取消'
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      comment: '首次行为时间'
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      comment: '状态更新时间'
    }
  }, {
    tableName: 'user_actions',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: true,
    // 联合唯一索引（Sequelize 会自动根据 uniqueKey 创建）
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'target_type', 'target_id', 'action_type'],
        name: 'unique_user_target_action'
      }
    ]
  });

  UserAction.associate = (models) => {
    UserAction.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    // target_id 的动态关联无法直接定义，需在业务代码中处理
  };

  return UserAction;
};