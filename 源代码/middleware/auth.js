const jwt = require('jsonwebtoken');
const { User } = require('../models');  // 导入 User 模型

/**
 * 认证中间件：验证 JWT 并获取用户信息
 */
const authenticate = async (req, res, next) => {
  try {
    // 从请求头获取 token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ code: 401, message: '未提供认证令牌' });
    }

    const token = authHeader.split(' ')[1];
    // 验证 token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 从数据库获取用户信息（可选，也可直接使用 decoded 中的信息）
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password_hash'] } // 不返回密码
    });
    if (!user) {
      return res.status(401).json({ code: 401, message: '用户不存在' });
    }

    // 检查用户状态
    if (user.status === 'banned') {
      return res.status(403).json({ code: 403, message: '账号已被封禁' });
    }

    // 将用户信息挂载到 req
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ code: 401, message: '无效的令牌' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ code: 401, message: '令牌已过期' });
    }
    console.error('认证中间件错误:', error);
    return res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
};

/**
 * 可选：检查角色权限
 * @param {...string} roles 允许的角色列表
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ code: 401, message: '未认证' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ code: 403, message: '权限不足' });
    }
    next();
  };
};

module.exports = { authenticate, authorize };