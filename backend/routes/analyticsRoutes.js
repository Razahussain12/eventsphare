const express = require('express');
const router = express.Router();
const {
  getAttendeeReport,
  getExhibitorReport,
  getSessionReport
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   GET /api/analytics/reports/attendees
// @desc    Get attendee analytics
// @access  Private/Admin
router.get('/reports/attendees', protect, authorize('admin'), getAttendeeReport);

// @route   GET /api/analytics/reports/exhibitors
// @desc    Get exhibitor analytics
// @access  Private/Admin
router.get('/reports/exhibitors', protect, authorize('admin'), getExhibitorReport);

// @route   GET /api/analytics/reports/sessions
// @desc    Get session/analytics
// @access  Private/Admin
router.get('/reports/sessions', protect, authorize('admin'), getSessionReport);

module.exports = router;