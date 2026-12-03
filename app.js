const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// 创建 Express 应用
const app = express();

// 1. 全局中间件（必须放在路由之前）
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. 静态文件服务
app.use(express.static(path.join(__dirname, '.')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 3. 导入所有路由模块
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const gameRoutes = require('./routes/gameRoutes');
const postRoutes = require('./routes/postRoutes');
const adminRoutes = require('./routes/adminRoutes');
const tagRoutes = require('./routes/tagRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');

// 4. 注册路由（挂载到 /api/v1 前缀下）
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/games', gameRoutes);
app.use('/api/v1/posts', postRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/tags', tagRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/favorites', favoriteRoutes);

// 5. 访问根路径直接进入前端页面
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'test.html'));
});

// 5. 基础测试路由
app.get('/api', (req, res) => {
  res.json({ message: '游戏社区后端 API 运行正常！' });
});

// 6. 导出 app（由 server.js 负责监听，不要在这里 listen）
module.exports = app;