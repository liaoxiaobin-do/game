const express = require('express');
const { getTrendData, getCompetitionData } = require('../controllers/analyticsController');

const router = express.Router();

router.get('/trend', getTrendData);
router.get('/competition', getCompetitionData);

module.exports = router;