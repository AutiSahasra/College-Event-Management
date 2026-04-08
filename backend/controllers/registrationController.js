const Registration = require('../models/Registration');
const Event = require('../models/Event');
const Notification = require('../models/Notification');

// @desc    Register for event
// @route   POST /api/registrations
// @access  Private (Student)
const registerForEvent = async (req, res) => {
  try {
    const { eventId, responses } = req.body;

    // Find event and check availability
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status !== 'published') {
      return res.status(400).json({ success: false, message: 'Event is not accepting registrations' });
    }

    // Check registration deadline
    if (event.registrationDeadline && new Date() > event.registrationDeadline) {
      return res.status(400).json({ success: false, message: 'Registration deadline has passed' });
    }

    // Check for duplicate registration (atomic operation)
    const existing = await Registration.findOne({ eventId, studentId: req.user._id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You are already registered for this event' });
    }

    // Check capacity with atomic increment
    const updatedEvent = await Event.findOneAndUpdate(
      { _id: eventId, registeredCount: { $lt: event.capacity } },
      { $inc: { registeredCount: 1 } },
      { new: true }
    );

    if (!updatedEvent) {
      return res.status(400).json({ success: false, message: 'Event is fully booked' });
    }

    // Create registration
    const registration = await Registration.create({
      eventId,
      studentId: req.user._id,
      responses: responses || {}
    });

    await registration.populate([
      { path: 'eventId', select: 'title date venue' },
      { path: 'studentId', select: 'name email' }
    ]);

    // Create confirmation notification
    await Notification.create({
      title: 'Registration Confirmed!',
      message: `You have successfully registered for "${event.title}"`,
      type: 'registration_confirmed',
      eventId,
      recipients: [{ userId: req.user._id }],
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      data: registration,
      message: 'Successfully registered for event!'
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'You are already registered for this event' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get registrations for an event
// @route   GET /api/registrations/event/:eventId
// @access  Private (Organizer/Admin)
const getEventRegistrations = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    // Organizer can only see their own event's registrations
    if (event.organizerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Registration.countDocuments({ eventId: req.params.eventId });
    const registrations = await Registration.find({ eventId: req.params.eventId })
      .populate('studentId', 'name email department year avatar')
      .sort('-createdAt')
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: registrations,
      pagination: { page: parseInt(page), limit: parseInt(limit), total }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get student's registrations
// @route   GET /api/registrations/my-registrations
// @access  Private (Student)
const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ studentId: req.user._id })
      .populate({
        path: 'eventId',
        select: 'title date venue status category banner organizerId',
        populate: { path: 'organizerId', select: 'name' }
      })
      .sort('-createdAt');

    res.json({ success: true, data: registrations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel registration
// @route   DELETE /api/registrations/:id
// @access  Private (Student)
const cancelRegistration = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    if (registration.studentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Decrement event count
    await Event.findByIdAndUpdate(registration.eventId, { $inc: { registeredCount: -1 } });
    await Registration.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Registration cancelled successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { registerForEvent, getEventRegistrations, getMyRegistrations, cancelRegistration };
