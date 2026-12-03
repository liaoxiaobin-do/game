const app = require('./app');
const sequelize = require('./config/database');
const PORT = process.env.PORT || 3000;

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ 未捕获的 Promise 拒绝:', reason);
});


 sequelize.sync({ force: false })
   .then(() => {
     console.log('数据库同步完成');
     app.listen(PORT, () => {
       console.log(`服务器运行在 http://localhost:${PORT}`);
     });
   })
   .catch(err => {
     console.error('数据库同步失败:', err);
     process.exit(1);
   });

