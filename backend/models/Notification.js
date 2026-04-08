const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  message: {
    type: String,
    required: true,
    maxlength: 500
  },
  title: {
    type: String,
    required: true,
    maxlength: 100
  },
  type: {
    type: String,
    enum: ['event_update', 'registration_confirmed', 'event_reminder', 'event_cancelled', 'general'],
    default: 'general'
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event'
  },
  recipients: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    read: {
      type: Boolean,
      default: false
    },
    readAt: Date
  }],
  // For broadcast notifications to all or by role
  targetRole: {
    type: String,
    enum: ['all', 'student', 'organizer', 'admin', null],
    default: null
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

notificationSchema.index({ 'recipients.userId': 1 });
notificationSchema.index({ eventId: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
