const express = require('express');
const { getUsers, deleteUser, toggleUserStatus, getAnalytics, getAllEvents } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.get('/analytics', getAnalytics);
router.get('/events', getAllEvents);

module.exports = router;
