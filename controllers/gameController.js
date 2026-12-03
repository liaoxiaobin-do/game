const { Game, Tag, User, GameTag } = require('../models');
const { Op } = require('sequelize');

// 获取游戏列表（公开，支持筛选）
exports.getGames = async (req, res) => {
  try {
    const { keyword = '', page = 1, size = 10, tags = '', status } = req.query;
    const offset = (page - 1) * size;
    const limit = parseInt(size);

    let where = {};
    if (keyword) where.title = { [Op.like]: `%${keyword}%` };
    // 普通用户只能看到已上线的游戏
    if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'content_admin')) {
      where.status = 'approved';
    } else if (status) {
      where.status = status;
    }

    let include = [];
    if (tags) {
      const tagNames = tags.split(',');
      include.push({
        model: Tag,
        as: 'tags',
        where: { name: { [Op.in]: tagNames } },
        through: { attributes: [] }
      });
    }

    const { count, rows } = await Game.findAndCountAll({
      where,
      include,
      distinct: true,
      offset,
      limit,
      order: [['created_at', 'DESC']]
    });

    res.json({ code: 200, data: { total: count, list: rows, page: parseInt(page), size: limit } });
  } catch (error) {
    console.error('获取游戏列表失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.getGameById = async (req, res) => {
  try {
    const game = await Game.findByPk(req.params.id, {
      include: [
        { model: Tag, as: 'tags' },
        { model: User, as: 'uploader', attributes: ['id', 'username'] }
      ]
    });
    if (!game) {
      return res.status(404).json({ code: 404, message: '游戏不存在' });
    }

    // 权限控制：只有管理员和内容管理员可以看到非 approved 的游戏
    const isAdmin = req.user && (req.user.role === 'admin' || req.user.role === 'content_admin');
    if (!isAdmin && game.status !== 'approved') {
      return res.status(403).json({ code: 403, message: '游戏尚未上线，无法查看' });
    }

    res.json({ code: 200, data: game });
  } catch (error) {
    console.error('获取游戏详情失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

// 开发者上传游戏（提交审核）
exports.createGame = async (req, res) => {
  try {
    const { title, cover_image, description, category, tags, download_url } = req.body;
    if (!title || !description) {
      return res.status(400).json({ code: 400, message: '标题和简介不能为空' });
    }
    const game = await Game.create({
      title,
      cover_image,
      description,
      category,
      download_url,
      uploader_id: req.user.id,
      status: 'pending',
      rating: 0
    });
    // 处理标签关联
    if (tags && Array.isArray(tags)) {
      const tagInstances = await Tag.findAll({ where: { name: tags } });
      await game.setTags(tagInstances);
    }
    res.status(201).json({ code: 201, message: '游戏已提交审核', data: game });
  } catch (error) {
    console.error('上传游戏失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

// 管理员上下架
exports.updateGameStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ code: 400, message: '状态值无效' });
    }
    const game = await Game.findByPk(req.params.id);
    if (!game) return res.status(404).json({ code: 404, message: '游戏不存在' });
    game.status = status;
    game.reviewed_by = req.user.id;
    game.reviewed_at = new Date();
    await game.save();
    res.json({ code: 200, message: '游戏状态已更新', data: game });
  } catch (error) {
    console.error('更新游戏状态失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

// 管理员审核（通过/拒绝，与上面类似，可合并，但单独写便于扩展）
exports.auditGame = exports.updateGameStatus;