const { Tag, UserPreference } = require('../models');

// 获取所有标签（按维度分组）
exports.getTags = async (req, res) => {
  try {
    const tags = await Tag.findAll();
    // 按 dimension 分组
    const grouped = {};
    tags.forEach(tag => {
      if (!grouped[tag.dimension]) grouped[tag.dimension] = [];
      grouped[tag.dimension].push(tag);
    });
    res.json({ code: 200, data: grouped });
  } catch (error) {
    console.error('获取标签失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

// 保存用户偏好
exports.saveUserPreferences = async (req, res) => {
  try {
    let { tagIds, tagNames } = req.body;
    const userId = req.user.id;

    // 如果传了 tagNames，先转换成 tagIds
    if (tagNames && tagNames.length) {
      const tags = await Tag.findAll({ where: { name: tagNames } });
      tagIds = tags.map(t => t.id);
    }

    if (!tagIds || !tagIds.length) {
      return res.status(400).json({ code: 400, message: '请至少选择一个标签' });
    }

    await UserPreference.destroy({ where: { user_id: userId } });
    const records = tagIds.map(tagId => ({ user_id: userId, tag_id: tagId }));
    await UserPreference.bulkCreate(records);

    res.json({ code: 200, message: '偏好已保存' });
  } catch (error) {
    console.error('保存偏好失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

// 获取用户偏好
exports.getUserPreferences = async (req, res) => {
  try {
    const prefs = await UserPreference.findAll({
      where: { user_id: req.user.id },
      include: [{ model: Tag, as: 'tag' }]
    });
    const tagIds = prefs.map(p => p.tag_id);
    res.json({ code: 200, data: { tagIds, tags: prefs.map(p => p.tag) } });
  } catch (error) {
    console.error('获取偏好失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};