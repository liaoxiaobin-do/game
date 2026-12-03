const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// 注册验证规则
const registerValidation = [
  body('username')
    .notEmpty().withMessage('用户名不能为空')
    .isLength({ min: 3, max: 50 }).withMessage('用户名长度需在3-50字符之间'),
  body('phone')
    .notEmpty().withMessage('手机号不能为空')
    .matches(/^1[3-9]\d{9}$/).withMessage('请输入有效的手机号'),
  body('password')
    .notEmpty().withMessage('密码不能为空')
    .isLength({ min: 6 }).withMessage('密码长度至少6位'),
  body('role')
    .optional()
    .isIn(['player', 'developer']).withMessage('角色只能是 player 或 developer')
];

// 登录验证规则
const loginValidation = [
  body('account')
    .notEmpty().withMessage('账号不能为空'),
  body('password')
    .notEmpty().withMessage('密码不能为空')
];

// 更新个人信息验证规则
const updateValidation = [
  body('newUsername')
    .optional()
    .isLength({ min: 3, max: 50 }).withMessage('用户名长度需在3-50字符之间'),
  body('newPassword')
    .optional()
    .isLength({ min: 6 }).withMessage('密码长度至少6位')
];

// 注册
router.post('/register', registerValidation, authController.register);

// 登录
router.post('/login', loginValidation, authController.login);

// 获取当前用户信息（需要认证）
router.get('/me', authenticate, authController.getMe);

// 修改个人信息（需要认证）
router.put('/profile', authenticate, updateValidation, authController.updateProfile);

module.exports = router;