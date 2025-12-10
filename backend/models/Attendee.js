const mongoose = require('mongoose');

const attendeeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  registeredEvents: [{
    expoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: true,
    },
    registrationDate: {
      type: Date,
      default: Date.now,
    },
  }],
  bookmarkedSessions: [{
    type: String, // Could be session IDs or titles
    trim: true,
  }],
  interests: [{
    type: String,
    trim: true,
  }],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Attendee', attendeeSchema);