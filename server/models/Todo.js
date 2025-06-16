const mongoose = require('mongoose');

/**
 * Email Reminder Schema
 * Embedded document schema for email reminders
 * Contains email address, reminder time, and notification status
 */
const emailReminderSchema = {
  email: {
    type: String,
    required: true
  },
  reminderTime: {
    type: Date,
    required: true
  },
  notified: {
    type: Boolean,
    default: false
  }
};

/**
 * Todo Schema
 * Defines the structure for todo task documents in MongoDB
 * Includes task text, completion status, deadline, user reference
 * and array of email reminders
 */
const todoSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  },
  deadline: {
    type: Date,
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  emailReminders: [emailReminderSchema]
}, {
  timestamps: true
});

module.exports = mongoose.model('Todo', todoSchema);