const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
      maxlength: [4000, 'Message too long'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

/**
 * AiChatSession — one document per conversation of the AI Career Assistant.
 *
 * A signed-in user may own several conversations (ChatGPT-style history):
 * create, list, rename, reopen and delete — always scoped to their own
 * userId taken from the verified JWT, never from the client payload.
 * Guests keep history in the browser only (localStorage).
 *
 * Only role + content are stored — no PII beyond the user reference.
 */
const aiChatSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true, // NOT unique: one user can have many conversations
    },
    title: {
      type: String,
      default: 'New conversation',
      trim: true,
      maxlength: [80, 'Title too long'],
    },
    messages: {
      type: [chatMessageSchema],
      default: [],
    },
  },
  { timestamps: true }
);

// Hard cap so the stored transcript (and the prompt we rebuild from it) can
// never grow without bound. Oldest messages are dropped first.
const MAX_STORED_MESSAGES = 40;

aiChatSessionSchema.methods.appendMessage = function appendMessage(role, content) {
  this.messages.push({ role, content, createdAt: new Date() });
  if (this.messages.length > MAX_STORED_MESSAGES) {
    this.messages = this.messages.slice(-MAX_STORED_MESSAGES);
  }
  return this;
};

// Newest conversations first when listing history.
aiChatSessionSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model('AiChatSession', aiChatSessionSchema);
module.exports.MAX_STORED_MESSAGES = MAX_STORED_MESSAGES;
