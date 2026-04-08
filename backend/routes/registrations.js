const express = require('express');
const {
  registerForEvent, getEventRegistrations, getMyRegistrations, cancelRegistration
} = require('../controllers/registrationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('student'), registerForEvent);
router.get('/my-registrations', protect, getMyRegistrations);
router.get('/event/:eventId', protect, authorize('organizer', 'admin'), getEventRegistrations);
router.delete('/:id', protect, authorize('student'), cancelRegistration);

module.exports = router;
