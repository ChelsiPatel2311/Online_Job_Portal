const express = require('express');
const { getHomeStats } = require('../controllers/statsController');

const router = express.Router();

// Public — landing page counters, no authentication required
router.get('/home', getHomeStats);

module.exports = router;
