module.exports = (sequelize, DataTypes) => {
  const DeveloperApplication = sequelize.define('DeveloperApplication', {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: '申请唯一标识'
    },
    user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      comment: '申请人(普通用户)ID'
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '申请理由'
    },
    portfolio: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '作品链接或说明'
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
    }
  }, {
    tableName: 'developer_applications',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    underscored: true,
  });

  DeveloperApplication.associate = (models) => {
    DeveloperApplication.belongsTo(models.User, { foreignKey: 'user_id', as: 'applicant' });
    DeveloperApplication.belongsTo(models.User, { foreignKey: 'reviewed_by', as: 'reviewer' });
  };

  return DeveloperApplication;
};