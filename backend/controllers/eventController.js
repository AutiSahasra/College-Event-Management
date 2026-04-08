const { validationResult } = require('express-validator');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');

// @desc    Get all events (with filters & pagination)
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res) => {
  try {
    const {
      page = 1, limit = 12,
      category, search,
      status = 'published',
      sort = '-createdAt',
    } = req.query;

    const query = { status };
    if (category && category !== 'all') query.category = category;
    if (search) {
      query.$or = [
        { title:       { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { venue:       { $regex: search, $options: 'i' } },
        { tags:        { $regex: search, $options: 'i' } },
      ];
    }

    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await Event.countDocuments(query);
    const events = await Event.find(query)
      .populate('organizerId', 'name email avatar department')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    res.json({
      success: true,
      data: events,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
const getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizerId', 'name email avatar department');
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get last-modified timestamp — used by student side for polling
// @route   GET /api/events/last-updated
// @access  Public
const getLastUpdated = async (req, res) => {
  try {
    const latest = await Event.findOne({ status: 'published' }).sort('-updatedAt').select('updatedAt').lean();
    res.json({ success: true, lastUpdated: latest ? latest.updatedAt : new Date(0) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create event
// @route   POST /api/events
// @access  Private (Organizer/Admin)
const createEvent = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const event = await Event.create({ ...req.body, organizerId: req.user._id });
    await event.populate('organizerId', 'name email avatar');
    res.status(201).json({ success: true, data: event, message: 'Event created successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update event + auto-notify registrants of critical changes
// @route   PUT /api/events/:id
// @access  Private (Organizer / Admin)
const updateEvent = async (req, res) => {
  try {
    let event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    if (event.organizerId.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized to update this event' });

    // Detect meaningful changes
    const changedFields = [];
    if (req.body.date  && new Date(req.body.date).getTime()  !== event.date?.getTime())  changedFields.push('date/time');
    if (req.body.venue && req.body.venue !== event.venue)                                  changedFields.push('venue');
    if (req.body.status && req.body.status !== event.status)                               changedFields.push('status');

    event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('organizerId', 'name email avatar');

    // Auto-notify registered students about critical changes
    if (changedFields.length > 0) {
      const regs = await Registration.find({ eventId: req.params.id, status: 'confirmed' }).select('studentId');
      if (regs.length > 0) {
        await Notification.create({
          title: `📢 Event Updated — ${event.title}`,
          message: `The ${changedFields.join(' and ')} for "${event.title}" has been updated. Please check the event page for the latest details.`,
          type: 'event_update',
          eventId: event._id,
          recipients: regs.map(r => ({ userId: r.studentId })),
          createdBy: req.user._id,
        });
      }
    }

    res.json({ success: true, data: event, message: 'Event updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete event + cascade + notify registrants
// @route   DELETE /api/events/:id
// @access  Private (Organizer / Admin)
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    if (event.organizerId.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized to delete this event' });

    // Notify BEFORE deleting
    const regs = await Registration.find({ eventId: req.params.id, status: 'confirmed' }).select('studentId');
    if (regs.length > 0) {
      await Notification.create({
        title: `❌ Event Cancelled — ${event.title}`,
        message: `We're sorry to inform you that "${event.title}" (${event.date.toDateString()}) has been cancelled by the organizer. Your registration has been removed.`,
        type: 'event_cancelled',
        eventId: event._id,
        recipients: regs.map(r => ({ userId: r.studentId })),
        createdBy: req.user._id,
      });
    }

    await Promise.all([
      Event.findByIdAndDelete(req.params.id),
      Registration.deleteMany({ eventId: req.params.id }),
    ]);

    res.json({ success: true, message: `Event deleted. ${regs.length} registrant(s) notified.` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get organizer's events with live registration counts
// @route   GET /api/events/my-events
// @access  Private (Organizer)
const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizerId: req.user._id }).sort('-createdAt').lean();
    const eventsWithStats = await Promise.all(
      events.map(async (event) => {
        const registrationCount = await Registration.countDocuments({ eventId: event._id, status: 'confirmed' });
        return { ...event, registrationCount };
      })
    );
    res.json({ success: true, data: eventsWithStats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getEvents, getEvent, getLastUpdated, createEvent, updateEvent, deleteEvent, getMyEvents };
