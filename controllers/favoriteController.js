const { Favorite, Game } = require('../models');

/**
 * 我的收藏列表
 * GET /api/v1/favorites
 */
exports.listFavorites = async (req, res) => {
  try {
    const rows = await Favorite.findAll({
      where: { user_id: req.user.id },
      include: [{ model: Game, as: 'game' }],
      order: [['created_at', 'DESC']]
    });

    const list = rows.map(r => ({
      game_id: r.game_id,
      created_at: r.created_at,
      game: r.game || null
    }));

    res.json({ code: 200, data: { total: list.length, list } });
  } catch (error) {
    console.error('获取收藏失败:', error);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
};

/**
 * 添加收藏
 * POST /api/v1/favorites   body: { gameId }
 */
exports.addFavorite = async (req, res) => {
  try {
    const gameId = req.body.gameId || req.body.game_id;
    if (!gameId) {
      return res.status(400).json({ code: 400, message: '缺少 gameId' });
    }

    const game = await Game.findByPk(gameId);
    if (!game) {
      return res.status(404).json({ code: 404, message: '游戏不存在' });
    }

    const [record, created] = await Favorite.findOrCreate({
      where: { user_id: req.user.id, game_id: gameId }
    });

    res.json({
      code: 200,
      message: created ? '收藏成功' : '已收藏过该游戏',
      data: { game_id: record.game_id, created: created }
    });
  } catch (error) {
    console.error('添加收藏失败:', error);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
};

/**
 * 取消收藏
 * DELETE /api/v1/favorites/:gameId
 */
exports.removeFavorite = async (req, res) => {
  try {
    const gameId = req.params.gameId;
    const removed = await Favorite.destroy({
      where: { user_id: req.user.id, game_id: gameId }
    });

    res.json({
      code: 200,
      message: removed ? '已取消收藏' : '未收藏该游戏',
      data: { game_id: gameId, removed }
    });
  } catch (error) {
    console.error('取消收藏失败:', error);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
};
