const Expo = require('../models/Expo');
const User = require('../models/User');

// @desc    Get public homepage statistics
// @route   GET /api/public/stats
// @access  Public
const getPublicStats = async (req, res) => {
  try {
    // Get total events count
    const totalEvents = await Expo.countDocuments();

    // Get total attendees count (users with role 'attendee')
    const totalAttendees = await User.countDocuments({ role: 'attendee' });

    // Get upcoming events count
    const now = new Date();
    const upcomingEvents = await Expo.countDocuments({ date: { $gte: now } });

    res.json({
      totalEvents,
      totalAttendees,
      upcomingEvents,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get upcoming events for homepage
// @route   GET /api/public/upcoming-events
// @access  Public
const getUpcomingEvents = async (req, res) => {
  try {
    const now = new Date();
    const events = await Expo.find({ date: { $gte: now } })
      .sort({ date: 1 })
      .limit(3)
      .select('title date location description theme');

    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPublicStats,
  getUpcomingEvents,
};