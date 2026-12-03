const express = require('express');
const { getTags, saveUserPreferences, getUserPreferences } = require('../controllers/tagController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', getTags);                          // 获取所有可用标签（按维度）
router.get('/preferences', authenticate, getUserPreferences);
router.post('/preferences', authenticate, saveUserPreferences);

module.exports = router;