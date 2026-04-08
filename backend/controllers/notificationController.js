const Notification = require('../models/Notification');
const Registration = require('../models/Registration');

// @desc    Send notification to event registrants
// @route   POST /api/notifications
// @access  Private (Organizer/Admin)
const sendNotification = async (req, res) => {
  try {
    const { title, message, eventId, type = 'event_update' } = req.body;

    // Get all registered students for this event
    const registrations = await Registration.find({ eventId, status: 'confirmed' });
    const recipients = registrations.map(r => ({ userId: r.studentId }));

    if (recipients.length === 0) {
      return res.status(400).json({ success: false, message: 'No registered students found' });
    }

    const notification = await Notification.create({
      title,
      message,
      type,
      eventId,
      recipients,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      data: notification,
      message: `Notification sent to ${recipients.length} students`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's notifications
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const notifications = await Notification.find({
      'recipients.userId': req.user._id
    })
      .populate('eventId', 'title date')
      .sort('-createdAt')
      .skip(skip)
      .limit(parseInt(limit));

    // Add read status for current user
    const processedNotifications = notifications.map(n => {
      const recipient = n.recipients.find(r => r.userId.toString() === req.user._id.toString());
      return {
        ...n.toJSON(),
        isRead: recipient ? recipient.read : false
      };
    });

    const unreadCount = await Notification.countDocuments({
      'recipients': { $elemMatch: { userId: req.user._id, read: false } }
    });

    res.json({ success: true, data: processedNotifications, unreadCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark notifications as read
// @route   PUT /api/notifications/read
// @access  Private
const markAsRead = async (req, res) => {
  try {
    const { notificationIds } = req.body;

    await Notification.updateMany(
      {
        _id: { $in: notificationIds },
        'recipients.userId': req.user._id
      },
      {
        $set: {
          'recipients.$.read': true,
          'recipients.$.readAt': new Date()
        }
      }
    );

    res.json({ success: true, message: 'Notifications marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark all as read
// @route   PUT /api/notifications/read-all
// @access  Private
const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { 'recipients.userId': req.user._id, 'recipients.read': false },
      { $set: { 'recipients.$.read': true, 'recipients.$.readAt': new Date() } }
    );
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { sendNotification, getNotifications, markAsRead, markAllAsRead };
