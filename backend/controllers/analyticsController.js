const User = require('../models/User');
const Expo = require('../models/Expo');
const Exhibitor = require('../models/Exhibitor');
const Attendee = require('../models/Attendee');

// @desc    Get attendee analytics
// @route   GET /api/analytics/reports/attendees
// @access  Private/Admin
const getAttendeeReport = async (req, res) => {
  try {
    // Total attendees count
    const totalAttendees = await User.countDocuments({ role: 'attendee' });

    // Attendees registered per expo
    const attendeesPerExpo = await Attendee.aggregate([
      {
        $unwind: '$registeredEvents'
      },
      {
        $lookup: {
          from: 'expos',
          localField: 'registeredEvents.expoId',
          foreignField: '_id',
          as: 'expo'
        }
      },
      {
        $unwind: '$expo'
      },
      {
        $group: {
          _id: '$expo.title',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // Registration trends over time
    const registrationTrends = await Attendee.aggregate([
      {
        $unwind: '$registeredEvents'
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$registeredEvents.registrationDate'
            }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id': 1 }
      }
    ]);

    res.json({
      totalAttendees,
      attendeesPerExpo,
      registrationTrends
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get exhibitor analytics
// @route   GET /api/analytics/reports/exhibitors
// @access  Private/Admin
const getExhibitorReport = async (req, res) => {
  try {
    // Total exhibitors count
    const totalExhibitors = await User.countDocuments({ role: 'exhibitor' });

    // Exhibitor status distribution
    const exhibitorStatus = await Exhibitor.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Exhibitors per expo
    const exhibitorsPerExpo = await Exhibitor.aggregate([
      {
        $lookup: {
          from: 'expos',
          localField: 'expoId',
          foreignField: '_id',
          as: 'expo'
        }
      },
      {
        $unwind: '$expo'
      },
      {
        $group: {
          _id: '$expo.title',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // Top products by exhibitors
    const topProducts = await Exhibitor.aggregate([
      {
        $unwind: '$products'
      },
      {
        $group: {
          _id: '$products.name',
          count: { $sum: 1 },
          exhibitors: { $addToSet: '$companyName' }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      }
    ]);

    res.json({
      totalExhibitors,
      exhibitorStatus,
      exhibitorsPerExpo,
      topProducts
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get session/analytics
// @route   GET /api/analytics/reports/sessions
// @access  Private/Admin
const getSessionReport = async (req, res) => {
  try {
    // Total expos count
    const totalExpos = await Expo.countDocuments();

    // Expo themes distribution
    const expoThemes = await Expo.aggregate([
      {
        $group: {
          _id: '$theme',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // Upcoming vs past expos
    const now = new Date();
    const upcomingExpos = await Expo.countDocuments({ date: { $gte: now } });
    const pastExpos = await Expo.countDocuments({ date: { $lt: now } });

    // Most popular interests from attendees
    const popularInterests = await Attendee.aggregate([
      {
        $unwind: '$interests'
      },
      {
        $group: {
          _id: '$interests',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      }
    ]);

    // Bookmarked sessions
    const bookmarkedSessions = await Attendee.aggregate([
      {
        $unwind: '$bookmarkedSessions'
      },
      {
        $group: {
          _id: '$bookmarkedSessions',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      }
    ]);

    res.json({
      totalExpos,
      expoThemes,
      upcomingExpos,
      pastExpos,
      popularInterests,
      bookmarkedSessions
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAttendeeReport,
  getExhibitorReport,
  getSessionReport,
};