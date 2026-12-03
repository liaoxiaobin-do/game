const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { User, DeveloperApplication } = require('../models');

/**
 * 用户注册
 */
exports.register = async (req, res) => {
  try {
    // 验证请求参数
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ code: 400, message: errors.array()[0].msg });
    }

    const { username, phone, password, role = 'player' } = req.body;

    // 检查手机号是否已存在
    const existingPhone = await User.findOne({ where: { phone } });
    if (existingPhone) {
      return res.status(400).json({ code: 400, message: '手机号已被注册' });
    }

    // 密码哈希
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // 创建用户
    const user = await User.create({
      username,
      phone,
      password_hash: passwordHash,
      role,
      status: 'normal',
      developer_status: role === 'developer' ? '待审核' : null
    });

    // 如果是开发者注册，创建一条开发者申请记录
    if (role === 'developer') {
      await DeveloperApplication.create({
        user_id: user.id,
        reason: '申请成为开发者',
        status: 'pending'
      });
    }

    // 返回用户信息（不包含密码）
    const userData = user.toJSON();
    delete userData.password_hash;

    res.status(201).json({
      code: 201,
      message: role === 'developer' ? '注册成功，请等待管理员审核' : '注册成功',
      data: userData
    });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
};

/**
 * 用户登录
 */
exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ code: 400, message: errors.array()[0].msg });
    }

    const { account, password } = req.body;

    // 查找用户：支持用户名、手机号、用户ID
    let user = null;
    if (/^\d+$/.test(account)) {
      // 纯数字，可能是 ID
      user = await User.findByPk(parseInt(account));
    }
    if (!user) {
      user = await User.findOne({ where: { phone: account } });
    }

    if (!user) {
      return res.status(401).json({ code: 401, message: '账号或密码错误' });
    }
    // 查找用户后，验证密码前
    console.log('====== 登录调试 ======');
    console.log('account:', account);
    console.log('password:', password);
    console.log('user.password_hash:', user.password_hash);
    console.log('哈希长度:', user.password_hash ? user.password_hash.length : 0);


    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ code: 401, message: '账号或密码错误' });
    }

    // 检查用户状态
    if (user.status === 'banned') {
      return res.status(403).json({ code: 403, message: '账号已被封禁，无法登录' });
    }
    if (user.status === 'muted') {
      // 禁言用户仍可登录，但无法发帖评论，此处允许登录
    }

    // 开发者账号需要审核通过
    if (user.role === 'developer' && user.developer_status !== '已批准') {
      return res.status(403).json({ code: 403, message: '开发者账号尚未通过审核，请耐心等待' });
    }

    // 生成 JWT
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }  // 7天有效期
    );

    // 返回用户信息（不包含密码）
    const userData = user.toJSON();
    delete userData.password_hash;

    res.json({
      code: 200,
      message: '登录成功',
      data: {
        token,
        user: userData
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
};

/**
 * 获取当前登录用户信息
 */
exports.getMe = async (req, res) => {
  try {
    // req.user 已经在 authenticate 中间件中挂载
    const userData = req.user.toJSON();
    delete userData.password_hash;
    res.json({
      code: 200,
      data: userData
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
};

/**
 * 修改用户信息（用户名/密码）
 */
exports.updateProfile = async (req, res) => {
  try {
    const { newUsername, newPassword } = req.body;
    const userId = req.user.id;

    const updateData = {};

    // 修改用户名
    if (newUsername) {
      updateData.username = newUsername;
    }

    // 修改密码
    if (newPassword) {
      const salt = await bcrypt.genSalt(10);
      updateData.password_hash = await bcrypt.hash(newPassword, salt);
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ code: 400, message: '没有提供任何修改信息' });
    }

    await User.update(updateData, { where: { id: userId } });

    // 重新获取最新用户信息
    const updatedUser = await User.findByPk(userId, {
      attributes: { exclude: ['password_hash'] }
    });

    res.json({
      code: 200,
      message: '个人信息更新成功',
      data: updatedUser
    });
  } catch (error) {
    console.error('更新用户信息错误:', error);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
};