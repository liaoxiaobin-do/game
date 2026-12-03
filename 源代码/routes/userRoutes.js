const express = require('express');
const { searchUsers, getUserById } = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// 查找用户列表（需要登录，普通用户只能查看，管理员可以全部）
router.get('/', authenticate, searchUsers);

// 获取单个用户（公开或需登录，视情况）
router.get('/:id', authenticate, getUserById);

module.exports = router;