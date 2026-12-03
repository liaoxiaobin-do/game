const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: 'mysql',
        logging: false,          // 关闭SQL日志，保持终端整洁
        timezone: '+08:00',     // 设置时区为北京时间，防止时间错乱
        pool: {
            max: 10,            // 最大连接数，从默认值增大到 10
            min: 0,
            acquire: 60000,     // 获取连接超时（毫秒），从默认 30 秒延长到 60 秒
            idle: 10000
        }
    }
);

// 测试连接
sequelize.authenticate()
    .then(() => console.log('数据库连接成功'))
    .catch(err => console.error('数据库连接失败:', err));

module.exports = sequelize;