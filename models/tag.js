module.exports = (sequelize, DataTypes) => {
  const Tag = sequelize.define('Tag', {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      comment: '标签唯一标识'
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: '标签名称'
    },
    dimension: {
      type: DataTypes.ENUM(
        'category',        // 一级品类
        'core_mechanic',   // 二级核心玩法
        'perspective',     // 三级视角
        'difficulty',      // 三级难度/节奏
        'social',          // 三级社交
        'art_style',       // 三级美术风格
        'theme',           // 三级题材
        'payment',         // 三级付费模式
        'feature'          // 三级特色标签
      ),
      allowNull: false,
      comment: '标签所属维度'
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      comment: '创建时间'
    }
  }, {
    tableName: 'tags',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    underscored: true,
  });

  Tag.associate = (models) => {
    // 标签与游戏多对多
    Tag.belongsToMany(models.Game, { through: models.GameTag, foreignKey: 'tag_id', otherKey: 'game_id', as: 'games' });
    // 标签与用户多对多（偏好）
    Tag.belongsToMany(models.User, { through: models.UserPreference, foreignKey: 'tag_id', otherKey: 'user_id', as: 'users' });
  };

  return Tag;
};