// middleware/checkMuted.js
/**
 * 禁言检查中间件
 * 必须在 authenticate 中间件之后使用，确保 req.user 存在
 * 若用户状态为 'muted'，则拒绝请求并返回 403 错误
 */
const checkMuted = (req, res, next) => {
  // 防御性检查：如果用户对象不存在，说明未认证或认证中间件未正确执行
  if (!req.user) {
    return res.status(401).json({ code: 401, message: '未认证，请先登录' });
  }

  // 检查用户状态是否为禁言
  if (req.user.status === 'muted') {
    return res.status(403).json({
      code: 403,
      message: '您已被禁言，无法执行此操作。如需帮助，请联系管理员。'
    });
  }

  // 状态正常，放行
  next();
};

module.exports = checkMuted;