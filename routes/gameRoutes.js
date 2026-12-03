const express = require('express');
const { getGames, getGameById, createGame, updateGameStatus, auditGame } = require('../controllers/gameController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', getGames);                      // 公开
router.get('/:id', getGameById);                // 公开
router.post('/', authenticate, authorize('developer'), createGame);               // 开发者上传
router.put('/:id/status', authenticate, authorize('admin', 'content_admin'), updateGameStatus); // 管理员上下架
router.put('/:id/audit', authenticate, authorize('admin', 'content_admin'), auditGame);        // 管理员审核

module.exports = router;