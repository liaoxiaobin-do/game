const express = require('express');
const { listFavorites, addFavorite, removeFavorite } = require('../controllers/favoriteController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, listFavorites);
router.post('/', authenticate, addFavorite);
router.delete('/:gameId', authenticate, removeFavorite);

module.exports = router;
