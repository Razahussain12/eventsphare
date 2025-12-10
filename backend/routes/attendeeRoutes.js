const express = require('express');
const router = express.Router();
const {
  getEvents,
  registerForEvent,
  bookmarkSession,
  searchEvents,
  searchExhibitors,
  getAttendeeProfile
} = require('../controllers/attendeeController');
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   GET /api/attendees/events
// @desc    Get all events
// @access  Private/Attendee
router.get('/events', protect, authorize('attendee'), getEvents);

// @route   POST /api/attendees/registerEvent
// @desc    Register for an event
// @access  Private/Attendee
router.post('/registerEvent', protect, authorize('attendee'), registerForEvent);

// @route   POST /api/attendees/bookmarkSession
// @desc    Bookmark a session
// @access  Private/Attendee
router.post('/bookmarkSession', protect, authorize('attendee'), bookmarkSession);

// @route   GET /api/attendees/search/events
// @desc    Search events
// @access  Private/Attendee
router.get('/search/events', protect, authorize('attendee'), searchEvents);

// @route   GET /api/attendees/search/exhibitors
// @desc    Search exhibitors
// @access  Private/Attendee
router.get('/search/exhibitors', protect, authorize('attendee'), searchExhibitors);

// @route   GET /api/attendees/profile
// @desc    Get current user's attendee profile
// @access  Private/Attendee
router.get('/profile', protect, authorize('attendee'), getAttendeeProfile);

module.exports = router;