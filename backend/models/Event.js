const mongoose = require('mongoose');

const formFieldSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: {
    type: String,
    enum: ['text', 'email', 'number', 'select', 'checkbox', 'radio', 'textarea', 'date'],
    required: true
  },
  label: { type: String, required: true },
  placeholder: { type: String, default: '' },
  required: { type: Boolean, default: false },
  options: [{ type: String }], // For select/radio/checkbox
  validation: {
    minLength: Number,
    maxLength: Number,
    min: Number,
    max: Number,
    pattern: String
  }
});

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: 2000
  },
  category: {
    type: String,
    enum: ['technical', 'cultural', 'sports', 'workshop', 'seminar', 'hackathon', 'other'],
    default: 'other'
  },
  date: {
    type: Date,
    required: [true, 'Event date is required']
  },
  endDate: {
    type: Date
  },
  venue: {
    type: String,
    required: [true, 'Venue is required'],
    maxlength: 200
  },
  capacity: {
    type: Number,
    required: [true, 'Capacity is required'],
    min: 1
  },
  registeredCount: {
    type: Number,
    default: 0
  },
  organizerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  formFields: [formFieldSchema],
  banner: {
    type: String,
    default: ''
  },
  tags: [{ type: String }],
  status: {
    type: String,
    enum: ['draft', 'published', 'cancelled', 'completed'],
    default: 'published'
  },
  registrationDeadline: {
    type: Date
  },
  prizes: {
    type: String,
    default: ''
  },
  fees: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Virtual for seats left
eventSchema.virtual('seatsLeft').get(function() {
  return this.capacity - this.registeredCount;
});

// Index for efficient queries
eventSchema.index({ date: 1, status: 1 });
eventSchema.index({ organizerId: 1 });
eventSchema.index({ category: 1 });

module.exports = mongoose.model('Event', eventSchema);
