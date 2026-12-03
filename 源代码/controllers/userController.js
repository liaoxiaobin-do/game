const { User } = require('../models');
const { Op } = require('sequelize');

/**
 * 查找用户列表（管理员或普通用户可查找）
 * 支持按用户名/手机号/ID 模糊搜索，分页
 * GET /api/v1/users?keyword=xxx&page=1&size=10
 */
exports.searchUsers = async (req, res) => {
  try {
    const { keyword = '', page = 1, size = 10 } = req.query;
    const offset = (page - 1) * size;
    const limit = parseInt(size);

    // 构建搜索条件
    let where = {};
    if (keyword) {
      where = {
        [Op.or]: [
          { username: { [Op.like]: `%${keyword}%` } },
          { phone: { [Op.like]: `%${keyword}%` } },
          { id: { [Op.eq]: isNaN(keyword) ? 0 : parseInt(keyword) } }
        ]
      };
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password_hash'] }, // 不返回密码
      offset,
      limit,
      order: [['id', 'DESC']]
    });

    res.json({
      code: 200,
      data: {
        total: count,
        list: rows,
        page: parseInt(page),
        size: limit
      }
    });
  } catch (error) {
    console.error('查找用户失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

/**
 * 获取单个用户详情（可公开）
 * GET /api/v1/users/:id
 */
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password_hash'] }
    });
    if (!user) {
      return res.status(404).json({ code: 404, message: '用户不存在' });
    }
    res.json({ code: 200, data: user });
  } catch (error) {
    console.error('获取用户详情失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};