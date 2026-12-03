const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const {
  getAllUsers, updateUserStatus,
  getDeveloperApplications, auditDeveloperApplication,
  getPendingGames, auditGame,
  getDashboardStats,
  getPendingPosts,    // 之前添加的获取待审核帖子列表的方法
  auditPost           // 新添加的审核帖子方法
} = require('../controllers/adminController');

const router = express.Router();
router.use(authenticate);
router.use(authorize('admin', 'user_admin', 'content_admin')); // 基础权限，部分方法内部再细分

router.get('/users', authorize('admin', 'user_admin'), getAllUsers);
router.put('/users/:userId/status', authorize('admin', 'user_admin'), updateUserStatus);
router.get('/developer-applications', authorize('admin', 'user_admin'), getDeveloperApplications);
router.put('/developer-applications/:id/audit', authorize('admin', 'user_admin'), auditDeveloperApplication);
router.get('/games/pending', authorize('admin', 'content_admin'), getPendingGames);
router.put('/games/:id/audit', authorize('admin', 'content_admin'), auditGame);   // 复用游戏审核
router.get('/dashboard', authorize('admin'), getDashboardStats);
// 帖子审核相关
router.get('/posts', authenticate, authorize('admin', 'content_admin'), getPendingPosts);
router.put('/posts/:id/audit', authenticate, authorize('admin', 'content_admin'), auditPost);

module.exports = router;