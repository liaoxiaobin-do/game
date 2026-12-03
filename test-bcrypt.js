const bcrypt = require('bcryptjs');
const hash = '$2b$10$0NrcYf9pVytAhCxUw0M4DuJA8.p49uv48z2Zor9VOC/00DxffZCu2';
const password = 'admin123';

bcrypt.compare(password, hash, (err, result) => {
  if (err) console.error(err);
  console.log('✅ 密码匹配结果:', result);
});