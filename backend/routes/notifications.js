const express = require('express');
const { sendNotification, getNotifications, markAsRead, markAllAsRead } = require('../controllers/notificationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('organizer', 'admin'), sendNotification);
router.get('/', protect, getNotifications);
router.put('/read', protect, markAsRead);
router.put('/read-all', protect, markAllAsRead);

module.exports = router;
