const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/statisticsController');

// GET /api/statistics/revenue?from=2026-01-01&to=2026-03-31
router.get('/revenue', ctrl.getRevenue);

// GET /api/statistics/overview
router.get('/overview', ctrl.getOverview);

module.exports = router;
