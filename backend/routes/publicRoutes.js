const express = require('express');
const router = express.Router();
const { getPublicStats, getUpcomingEvents } = require('../controllers/publicController');

// @route   GET /api/public/stats
// @desc    Get public homepage statistics
// @access  Public
router.get('/stats', getPublicStats);

// @route   GET /api/public/upcoming-events
// @desc    Get upcoming events for homepage
// @access  Public
router.get('/upcoming-events', getUpcomingEvents);

module.exports = router;