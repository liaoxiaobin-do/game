module.exports = (sequelize, DataTypes) => {
  const GameTag = sequelize.define('GameTag', {
    game_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      references: {
        model: 'games',
        key: 'id'
      },
      comment: '游戏ID'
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
    tableName: 'game_tags',
    timestamps: false,
    underscored: true,
  });

  return GameTag;
};