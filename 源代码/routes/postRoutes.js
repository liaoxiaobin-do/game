const express = require('express');
const { getPosts, getPostById, createPost, likePost, addComment } = require('../controllers/postController');
const { authenticate } = require('../middleware/auth');
const checkMuted = require('../middleware/checkMuted');

const router = express.Router();

router.get('/', getPosts);
router.get('/:id', getPostById);
router.post('/', authenticate, checkMuted, createPost);
router.post('/:id/like', authenticate, checkMuted, likePost);
router.post('/:id/comments', authenticate, checkMuted, addComment);

module.exports = router;