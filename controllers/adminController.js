const { User, DeveloperApplication, Game, Post, PlayHistory, sequelize } = require('../models');
const { Op } = require('sequelize');

exports.getAllUsers = async (req, res) => {
  try {
    const { keyword = '', page = 1, size = 10 } = req.query;
    const offset = (page - 1) * size;
    const limit = parseInt(size);
    let where = {role: { [Op.notIn]: ['admin', 'user_admin', 'content_admin'] }};
    if (keyword) {
      where = {
        [Op.or]: [
          { username: { [Op.like]: `%${keyword}%` } },
          { phone: { [Op.like]: `%${keyword}%` } },
          { id: isNaN(keyword) ? 0 : parseInt(keyword) }
        ]
      };
    }
    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password_hash'] },
      offset,
      limit,
      order: [['id', 'DESC']]
    });
    res.json({ code: 200, data: { total: count, list: rows, page: parseInt(page), size: limit } });
  } catch (error) {
    console.error('获取用户列表失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.updateUserStatus = async (req, res) => {
  try {
    const { action } = req.body; // ban, mute, warn, unban, unmute, clearWarn
    const userId = req.params.userId;
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ code: 404, message: '用户不存在' });

    switch (action) {
      case 'ban': user.status = 'banned'; break;
      case 'mute': user.status = 'muted'; break;
      case 'warn': user.status = 'warned'; break;
      case 'unban': user.status = 'normal'; break;
      case 'unmute': user.status = 'normal'; break;
      case 'clearWarn': user.status = 'normal'; break;
      default: return res.status(400).json({ code: 400, message: '无效操作' });
    }
    await user.save();
    res.json({ code: 200, message: '用户状态已更新', data: user });
  } catch (error) {
    console.error('更新用户状态失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.getDeveloperApplications = async (req, res) => {
  try {
    const { status, page = 1, size = 10 } = req.query;
    const where = {};
    if (status) where.status = status;
    const offset = (page - 1) * size;
    const limit = parseInt(size);
    const { count, rows } = await DeveloperApplication.findAndCountAll({
      where,
      include: [{ model: User, as: 'applicant', attributes: ['id', 'username', 'phone'] }],
      offset,
      limit,
      order: [['created_at', 'DESC']]
    });
    res.json({ code: 200, data: { total: count, list: rows, page: parseInt(page), size: limit } });
  } catch (error) {
    console.error('获取开发者申请失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.auditDeveloperApplication = async (req, res) => {
  try {
    const { action } = req.body; // approve 或 reject
    const app = await DeveloperApplication.findByPk(req.params.id);
    if (!app) return res.status(404).json({ code: 404, message: '申请不存在' });
    if (action === 'approve') {
      app.status = 'approved';
      await User.update({ developer_status: '已批准', role: 'developer' }, { where: { id: app.user_id } });
    } else if (action === 'reject') {
      app.status = 'rejected';
      await User.update({ developer_status: '已驳回' }, { where: { id: app.user_id } });
    } else {
      return res.status(400).json({ code: 400, message: '无效操作' });
    }
    app.reviewed_by = req.user.id;
    app.reviewed_at = new Date();
    await app.save();
    res.json({ code: 200, message: '审核完成', data: app });
  } catch (error) {
    console.error('审核开发者申请失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.getPendingGames = async (req, res) => {
  try {
    const games = await Game.findAll({ where: { status: 'pending' }, include: [{ model: User, as: 'uploader', attributes: ['id', 'username'] }] });
    res.json({ code: 200, data: games });
  } catch (error) {
    console.error('获取待审核游戏失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.auditGame = async (req, res) => {
  try {
    const { action } = req.body; // approve / reject
    const game = await Game.findByPk(req.params.id);
    if (!game) return res.status(404).json({ code: 404, message: '游戏不存在' });
    game.status = action === 'approve' ? 'approved' : 'rejected';
    game.reviewed_by = req.user.id;
    game.reviewed_at = new Date();
    await game.save();
    res.json({ code: 200, message: '游戏审核完成', data: game });
  } catch (error) {
    console.error('审核游戏失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const dau = await PlayHistory.count({ distinct: true, col: 'user_id', where: { start_time: { [Op.gte]: new Date(new Date() - 24 * 60 * 60 * 1000) } } });
    const todayPosts = await Post.count({ where: { created_at: { [Op.gte]: new Date(new Date().setHours(0,0,0,0)) } } });
    const newUsers = await User.count({ where: { created_at: { [Op.gte]: new Date(new Date().setHours(0,0,0,0)) } } });
    res.json({ code: 200, data: { dau, todayPosts, newUsers } });
  } catch (error) {
    console.error('获取仪表盘数据失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};
// 获取待审核帖子列表
exports.getPendingPosts = async (req, res) => {
  try {
    const { page = 1, size = 10 } = req.query;
    const offset = (page - 1) * size;
    const limit = parseInt(size);

    const { count, rows } = await Post.findAndCountAll({
      where: { status: 0 },   // 假设 status=0 表示待审核，1表示已发布
      include: [
        { model: User, as: 'author', attributes: ['id', 'username'] },
        { model: Game, as: 'game', attributes: ['id', 'title'] }
      ],
      offset,
      limit,
      order: [['created_at', 'DESC']]
    });

    res.json({ code: 200, data: { total: count, list: rows, page: parseInt(page), size: limit } });
  } catch (error) {
    console.error('获取待审核帖子失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};
/**
 * 审核帖子（通过或删除）
 * PUT /api/v1/admin/posts/:id/audit
 * 权限：内容管理员 或 超级管理员
 */
exports.auditPost = async (req, res) => {
  try {
    const { action } = req.body;   // 'approve' 或 'delete'
    const postId = req.params.id;

    // 查找帖子
    const post = await Post.findByPk(postId);
    if (!post) {
      return res.status(404).json({ code: 404, message: '帖子不存在' });
    }

    if (action === 'approve') {
      // 假设 status: 0-待审核, 1-已发布, 2-已删除（或直接软删除）
      post.status = 1;   // 改为已发布
      await post.save();
      return res.json({ code: 200, message: '帖子审核通过，已发布' });
    }
    else if (action === 'delete') {
      // 硬删除（直接从数据库移除）
      await post.destroy();
      return res.json({ code: 200, message: '帖子已删除' });
    }
    else {
      return res.status(400).json({ code: 400, message: '无效的操作类型，请使用 approve 或 delete' });
    }
  } catch (error) {
    console.error('审核帖子失败:', error);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
};