const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    type: {
      type: String,
      enum: ['application', 'interview', 'announcement', 'complaint', 'urgent'],
      default: 'announcement',
    },
    // Who sent this notification (for campus notifications from recruiter)
    sentBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    sentByName: { type: String, default: '' },
    // Tag to identify campus notifications
    isCampusNotification: { type: Boolean, default: false },
    // Optional deep link — a dashboard section id (e.g. 'interviews') plus the
    // related record so the UI can render a "View" action.
    link:  { type: String, default: '' },
    refId: { type: mongoose.Schema.Types.ObjectId, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
