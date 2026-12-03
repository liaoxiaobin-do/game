const { Game, PlayHistory, sequelize } = require('../models');
const { Op } = require('sequelize');

// 模拟趋势数据（实际应从行为日志表聚合）
exports.getTrendData = async (req, res) => {
  try {
    // 这里简化返回模拟数据，实际可查询 user_actions 表按月份聚合
    const data = {
      labels: ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'],
      datasets: [
        { label: '开放世界', data: [22,28,35,42,48,52,58,62,70,78,85,96], borderColor: '#6366f1' },
        { label: '生存', data: [30,32,38,44,55,60,58,63,72,80,88,90], borderColor: '#f59e0b' },
        { label: '肉鸽', data: [18,20,26,30,40,50,55,60,68,72,79,85], borderColor: '#10b981' }
      ]
    };
    res.json({ code: 200, data });
  } catch (error) {
    console.error('获取趋势数据失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

// 竞争密度（各类别游戏数量）
exports.getCompetitionData = async (req, res) => {
  try {
    // 假设 category 字段存储品类名，按 category 统计
    const categories = ['开放世界','生存','肉鸽','科幻射击','修仙RPG','卡牌'];
    const counts = await Promise.all(categories.map(async cat => {
      const count = await Game.count({ where: { category: cat, status: 'approved' } });
      return count;
    }));
    res.json({ code: 200, data: { labels: categories, counts } });
  } catch (error) {
    console.error('获取竞争数据失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};