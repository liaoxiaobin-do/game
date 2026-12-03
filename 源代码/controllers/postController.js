const { Post, User, Game, Comment, UserAction } = require('../models');
const { Op } = require('sequelize');

exports.getPosts = async (req, res) => {
  try {
    const { keyword = '', gameId, page = 1, size = 10 } = req.query;
    const offset = (page - 1) * size;
    const limit = parseInt(size);

    let where = { status: 1 };
    if (keyword) {
      where[Op.or] = [
        { title: { [Op.like]: `%${keyword}%` } },
        { content: { [Op.like]: `%${keyword}%` } }
      ];
    }
    if (gameId) where.game_id = gameId;

    const { count, rows } = await Post.findAndCountAll({
      where,
      include: [
        { model: User, as: 'author', attributes: ['id', 'username'] },
        { model: Game, as: 'game', attributes: ['id', 'title'] }
      ],
      offset,
      limit,
      order: [['created_at', 'DESC']]
    });

    res.json({ code: 200, data: { total: count, list: rows, page: parseInt(page), size: limit } });
  } catch (error) {
    console.error('获取帖子列表失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.getPostById = async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.id, {
      include: [
        { model: User, as: 'author', attributes: ['id', 'username'] },
        { model: Game, as: 'game', attributes: ['id', 'title'] },
        { model: Comment, as: 'comments', include: [{ model: User, as: 'author', attributes: ['id', 'username'] }] }
      ]
    });
    if (!post || post.status !== 1) return res.status(404).json({ code: 404, message: '帖子不存在' });
    res.json({ code: 200, data: post });
  } catch (error) {
    console.error('获取帖子详情失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.createPost = async (req, res) => {
  try {
    const { title, content, game_id } = req.body;
    if (!content) return res.status(400).json({ code: 400, message: '内容不能为空' });
    const post = await Post.create({
      title: title || null,
      content,
      author_id: req.user.id,
      game_id: game_id || null,
      likes_count: 0,
      comments_count: 0,
      status: 1
    });
    res.status(201).json({ code: 201, message: '发布成功', data: post });
  } catch (error) {
    console.error('发布帖子失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.likePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id;
    const [action, created] = await UserAction.findOrCreate({
      where: {
        user_id: userId,
        target_type: 'post',
        target_id: postId,
        action_type: 'like'
      },
      defaults: { status: 1 }
    });
    if (!created && action.status === 1) {
      // 取消点赞
      action.status = 0;
      await action.save();
      await Post.decrement('likes_count', { where: { id: postId } });
      return res.json({ code: 200, message: '取消点赞', data: { liked: false } });
    } else if (!created && action.status === 0) {
      // 重新点赞
      action.status = 1;
      await action.save();
      await Post.increment('likes_count', { where: { id: postId } });
      return res.json({ code: 200, message: '点赞成功', data: { liked: true } });
    } else {
      await Post.increment('likes_count', { where: { id: postId } });
      return res.json({ code: 200, message: '点赞成功', data: { liked: true } });
    }
  } catch (error) {
    console.error('点赞操作失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ code: 400, message: '评论内容不能为空' });
    const comment = await Comment.create({
      post_id: req.params.id,
      user_id: req.user.id,
      content,
      likes_count: 0
    });
    await Post.increment('comments_count', { where: { id: req.params.id } });
    res.status(201).json({ code: 201, message: '评论成功', data: comment });
  } catch (error) {
    console.error('发表评论失败:', error);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
};