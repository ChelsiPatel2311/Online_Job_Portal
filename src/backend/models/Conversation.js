const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    // Always exactly 2 participants: [jobseeker/student, recruiter]
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
    ],
    lastMessage: {
      type: String,
      default: '',
    },
    lastMessageAt: {
      type: Date,
      default: null,
    },
    // Count of unread messages per participant  {userId: count}
    unreadCount: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  { timestamps: true }
);

// Ensure a unique conversation between any two users
conversationSchema.index({ participants: 1 });

module.exports = mongoose.model('Conversation', conversationSchema);
