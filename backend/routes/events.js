const express = require('express');
const { body } = require('express-validator');
const {
  getEvents, getEvent, getLastUpdated,
  createEvent, updateEvent, deleteEvent, getMyEvents,
} = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

const eventValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('venue').trim().notEmpty().withMessage('Venue is required'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  body('category').optional().isIn(['technical','cultural','sports','workshop','seminar','hackathon','other']),
];

// ⚠️  IMPORTANT: specific routes BEFORE :id param routes
router.get('/last-updated', getLastUpdated);
router.get('/my-events', protect, authorize('organizer', 'admin'), getMyEvents);

router.get('/',     getEvents);
router.get('/:id',  getEvent);
router.post('/',    protect, authorize('organizer', 'admin'), eventValidation, createEvent);
router.put('/:id',  protect, authorize('organizer', 'admin'), updateEvent);
router.delete('/:id', protect, authorize('organizer', 'admin'), deleteEvent);

module.exports = router;
