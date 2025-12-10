const Attendee = require('../models/Attendee');
const Expo = require('../models/Expo');
const Exhibitor = require('../models/Exhibitor');

// @desc    Get all events (expos)
// @route   GET /api/attendees/events
// @access  Private/Attendee
const getEvents = async (req, res) => {
  try {
    const events = await Expo.find({})
      .populate('createdBy', 'name email')
      .sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Register for an event
// @route   POST /api/attendees/registerEvent
// @access  Private/Attendee
const registerForEvent = async (req, res) => {
  try {
    const { expoId } = req.body;

    // Check if expo exists
    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Find or create attendee profile
    let attendee = await Attendee.findOne({ userId: req.user._id });

    if (!attendee) {
      attendee = await Attendee.create({ userId: req.user._id });
    }

    // Check if already registered
    const alreadyRegistered = attendee.registeredEvents.some(
      event => event.expoId.toString() === expoId
    );

    if (alreadyRegistered) {
      return res.status(400).json({ message: 'Already registered for this event' });
    }

    // Add event to registered events
    attendee.registeredEvents.push({
      expoId: expoId,
      registrationDate: new Date(),
    });

    await attendee.save();

    const populatedAttendee = await Attendee.findById(attendee._id)
      .populate('userId', 'name email')
      .populate('registeredEvents.expoId', 'title date location');

    res.status(201).json(populatedAttendee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bookmark a session
// @route   POST /api/attendees/bookmarkSession
// @access  Private/Attendee
const bookmarkSession = async (req, res) => {
  try {
    const { sessionTitle } = req.body;

    // Find or create attendee profile
    let attendee = await Attendee.findOne({ userId: req.user._id });

    if (!attendee) {
      attendee = await Attendee.create({ userId: req.user._id });
    }

    // Check if already bookmarked
    if (attendee.bookmarkedSessions.includes(sessionTitle)) {
      return res.status(400).json({ message: 'Session already bookmarked' });
    }

    attendee.bookmarkedSessions.push(sessionTitle);
    await attendee.save();

    res.json({ message: 'Session bookmarked successfully', attendee });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Search events
// @route   GET /api/attendees/search/events
// @access  Private/Attendee
const searchEvents = async (req, res) => {
  try {
    const { query } = req.query;

    const events = await Expo.find({
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { theme: { $regex: query, $options: 'i' } },
        { location: { $regex: query, $options: 'i' } },
      ],
    }).populate('createdBy', 'name email');

    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Search exhibitors
// @route   GET /api/attendees/search/exhibitors
// @access  Private/Attendee
const searchExhibitors = async (req, res) => {
  try {
    const { query } = req.query;

    const exhibitors = await Exhibitor.find({
      status: 'approved',
      $or: [
        { companyName: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { 'products.name': { $regex: query, $options: 'i' } },
        { 'products.description': { $regex: query, $options: 'i' } },
      ],
    })
      .populate('userId', 'name email')
      .populate('expoId', 'title date location');

    res.json(exhibitors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current user's attendee profile
// @route   GET /api/attendees/profile
// @access  Private/Attendee
const getAttendeeProfile = async (req, res) => {
  try {
    const attendee = await Attendee.findOne({ userId: req.user._id })
      .populate('userId', 'name email role')
      .populate('registeredEvents.expoId', 'title date location theme description');

    if (!attendee) {
      // Return default profile if none exists
      return res.json({
        userId: req.user,
        registeredEvents: [],
        bookmarkedSessions: [],
        interests: [],
      });
    }

    res.json(attendee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getEvents,
  registerForEvent,
  bookmarkSession,
  searchEvents,
  searchExhibitors,
  getAttendeeProfile,
};