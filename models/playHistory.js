// models/playHistory.js
module.exports = (sequelize, DataTypes) => {
  const PlayHistory = sequelize.define('PlayHistory', {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: '记录唯一标识'
    },
    user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '用户ID'
    },
    game_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '游戏ID'
    },
    start_time: {
      type: DataTypes.DATE,
      allowNull: false,
      comment: '开始游玩时间'
    },
    end_time: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '结束游玩时间'
    },
    // 注意：duration_minutes 是数据库中的生成列，不在模型中定义
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      comment: '创建时间'
    }
  }, {
    tableName: 'play_history',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    underscored: true,
    // 添加一个虚拟字段，用于在代码中获取时长（可选）
    getterMethods: {
      duration_minutes() {
        if (this.start_time && this.end_time) {
          const diff = this.end_time - this.start_time;
          return Math.floor(diff / (1000 * 60));
        }
        return null;
      }
    }
  });

  PlayHistory.associate = (models) => {
    PlayHistory.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    PlayHistory.belongsTo(models.Game, { foreignKey: 'game_id', as: 'game' });
  };

  return PlayHistory;
};