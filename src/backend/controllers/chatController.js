const Conversation = require('../models/Conversation');
const Message      = require('../models/Message');
const User         = require('../models/User');
const Job          = require('../models/Job');
const Application  = require('../models/Application');
const sendResponse = require('../utils/responseHandler');

const CANDIDATE_ROLES = ['student', 'jobseeker'];

// A candidate may only chat with recruiters whose jobs they applied to.
const hasApplicationLink = async (candidateId, recruiterId) => {
  const jobIds = await Job.find({ recruiterId }).distinct('_id');
  if (!jobIds.length) return false;
  const linked = await Application.countDocuments({
    applicantId: candidateId,
    jobId: { $in: jobIds },
  });
  return linked > 0;
};

// ── GET /api/chat/conversations ───────────────────────────────────────────────
// Returns all conversations for the logged-in user, newest first
const getConversations = async (req, res) => {
  try {
    const userId = req.user.userId;

    const conversations = await Conversation.find({
      participants: userId,
    })
      .populate('participants', 'fullName email role')
      .sort({ lastMessageAt: -1 });

    // Attach unread count for this user
    const result = conversations.map((c) => {
      const other = c.participants.find(
        (p) => p._id.toString() !== userId
      );
      const unread = c.unreadCount?.get(userId) || 0;
      return {
        _id:           c._id,
        participant:   other,
        lastMessage:   c.lastMessage,
        lastMessageAt: c.lastMessageAt,
        unread,
        updatedAt:     c.updatedAt,
      };
    });

    sendResponse(res, 200, true, 'Conversations retrieved', result);
  } catch (err) {
    console.error('getConversations:', err);
    sendResponse(res, 500, false, err.message);
  }
};

// ── POST /api/chat/conversations ──────────────────────────────────────────────
// Body: { participantId }  — finds existing conv or creates new one
const getOrCreateConversation = async (req, res) => {
  try {
    const userId        = req.user.userId;
    const { participantId } = req.body;

    if (!participantId) {
      return sendResponse(res, 400, false, 'participantId is required');
    }
    if (participantId === userId) {
      return sendResponse(res, 400, false, 'Cannot chat with yourself');
    }

    // Check participant exists
    const other = await User.findById(participantId).select('fullName email role');
    if (!other) return sendResponse(res, 404, false, 'User not found');

    const me = await User.findById(userId).select('role');
    if (!me) return sendResponse(res, 404, false, 'User not found');

    const iAmRecruiter   = me.role === 'recruiter';
    const otherIsCandidate = CANDIDATE_ROLES.includes(other.role);
    const otherIsRecruiter = other.role === 'recruiter';

    if (iAmRecruiter ? !otherIsCandidate : !otherIsRecruiter) {
      return sendResponse(
        res,
        403,
        false,
        iAmRecruiter
          ? 'You can only chat with candidates who applied to your jobs'
          : 'You can only chat with recruiters of companies you applied to'
      );
    }

    const [candidateId, recruiterId] = iAmRecruiter
      ? [other._id, me._id]
      : [me._id, other._id];

    if (!(await hasApplicationLink(candidateId, recruiterId))) {
      return sendResponse(
        res,
        403,
        false,
        iAmRecruiter
          ? 'This candidate has not applied to any of your jobs'
          : 'Apply to a job at this company first to start chatting'
      );
    }

    // Find existing conversation between these two users
    let conv = await Conversation.findOne({
      participants: { $all: [userId, participantId], $size: 2 },
    }).populate('participants', 'fullName email role');

    if (!conv) {
      conv = await Conversation.create({
        participants:  [userId, participantId],
        lastMessage:   '',
        lastMessageAt: new Date(),
        unreadCount:   {},
      });
      conv = await conv.populate('participants', 'fullName email role');
    }

    sendResponse(res, 200, true, 'Conversation ready', conv);
  } catch (err) {
    console.error('getOrCreateConversation:', err);
    sendResponse(res, 500, false, err.message);
  }
};

// ── GET /api/chat/conversations/:convId/messages ──────────────────────────────
const getMessages = async (req, res) => {
  try {
    const userId  = req.user.userId;
    const { convId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Verify user belongs to this conversation
    const conv = await Conversation.findOne({
      _id:          convId,
      participants: userId,
    });
    if (!conv) return sendResponse(res, 404, false, 'Conversation not found');

    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await Message.countDocuments({ conversationId: convId });

    const messages = await Message.find({ conversationId: convId })
      .populate('senderId',   'fullName role')
      .populate('receiverId', 'fullName role')
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Mark all received messages as read
    await Message.updateMany(
      { conversationId: convId, receiverId: userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    // Reset unread count for this user
    conv.unreadCount = conv.unreadCount || new Map();
    conv.unreadCount.set(userId, 0);
    await conv.save();

    sendResponse(res, 200, true, 'Messages retrieved', {
      messages,
      pagination: { page: parseInt(page), limit: parseInt(limit), total },
    });
  } catch (err) {
    console.error('getMessages:', err);
    sendResponse(res, 500, false, err.message);
  }
};

// ── POST /api/chat/conversations/:convId/messages ─────────────────────────────
// REST fallback for sending a message (Socket.IO is primary path)
const sendMessage = async (req, res) => {
  try {
    const senderId = req.user.userId;
    const { convId } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return sendResponse(res, 400, false, 'Message content is required');
    }

    const conv = await Conversation.findOne({
      _id:          convId,
      participants: senderId,
    });
    if (!conv) return sendResponse(res, 404, false, 'Conversation not found');

    const receiverId = conv.participants.find(
      (p) => p.toString() !== senderId
    );

    const message = await Message.create({
      conversationId: convId,
      senderId,
      receiverId,
      content:        content.trim(),
    });

    // Update conversation meta
    conv.lastMessage   = content.trim().substring(0, 100);
    conv.lastMessageAt = new Date();
    const prevUnread   = conv.unreadCount?.get(receiverId.toString()) || 0;
    if (!conv.unreadCount) conv.unreadCount = new Map();
    conv.unreadCount.set(receiverId.toString(), prevUnread + 1);
    await conv.save();

    const populated = await message.populate([
      { path: 'senderId',   select: 'fullName role' },
      { path: 'receiverId', select: 'fullName role' },
    ]);

    sendResponse(res, 201, true, 'Message sent', populated);
  } catch (err) {
    console.error('sendMessage:', err);
    sendResponse(res, 500, false, err.message);
  }
};

// ── PUT /api/chat/conversations/:convId/read ──────────────────────────────────
const markRead = async (req, res) => {
  try {
    const userId  = req.user.userId;
    const { convId } = req.params;

    await Message.updateMany(
      { conversationId: convId, receiverId: userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    await Conversation.findOneAndUpdate(
      { _id: convId, participants: userId },
      { [`unreadCount.${userId}`]: 0 }
    );

    sendResponse(res, 200, true, 'Messages marked as read');
  } catch (err) {
    sendResponse(res, 500, false, err.message);
  }
};

// ── GET /api/chat/users/recruiters ────────────────────────────────────────────
// Recruiters of companies the logged-in student/jobseeker has applied to
const getRecruiters = async (req, res) => {
  try {
    const userId = req.user.userId;

    const applications = await Application.find({ applicantId: userId })
      .populate({ path: 'jobId', select: 'recruiterId title companyName' })
      .sort({ appliedDate: -1 });

    const byRecruiter = new Map();
    applications.forEach((app) => {
      const job = app.jobId;
      if (!job || !job.recruiterId) return;
      const key = job.recruiterId.toString();
      if (!byRecruiter.has(key)) {
        byRecruiter.set(key, { id: job.recruiterId, companyName: job.companyName, jobs: new Set() });
      }
      if (job.title) byRecruiter.get(key).jobs.add(job.title);
    });

    const recruiters = await User.find({
      _id: { $in: [...byRecruiter.keys()] },
      role: 'recruiter',
      isActive: true,
    }).select('fullName email role');

    const result = recruiters
      .map((r) => {
        const meta = byRecruiter.get(r._id.toString());
        return {
          ...r.toObject(),
          companyName: meta.companyName || '',
          appliedJobs: [...meta.jobs],
        };
      })
      .sort((a, b) => (a.fullName || '').localeCompare(b.fullName || ''));

    sendResponse(res, 200, true, 'Recruiters retrieved', result);
  } catch (err) {
    console.error('getRecruiters:', err);
    sendResponse(res, 500, false, err.message);
  }
};

// ── GET /api/chat/users/candidates ───────────────────────────────────────────
// Students/jobseekers who applied to the logged-in recruiter's jobs
const getCandidates = async (req, res) => {
  try {
    const userId = req.user.userId;

    const jobs = await Job.find({ recruiterId: userId }).select('title companyName');
    if (!jobs.length) return sendResponse(res, 200, true, 'Candidates retrieved', []);

    const jobMeta = new Map(jobs.map((j) => [j._id.toString(), j]));

    const applications = await Application.find({
      jobId: { $in: [...jobMeta.keys()] },
    })
      .populate({ path: 'applicantId', select: 'fullName email role isActive' })
      .sort({ appliedDate: -1 });

    const byCandidate = new Map();
    applications.forEach((app) => {
      const applicant = app.applicantId;
      if (!applicant || !CANDIDATE_ROLES.includes(applicant.role)) return;
      if (applicant.isActive === false) return;
      const key = applicant._id.toString();
      if (!byCandidate.has(key)) {
        byCandidate.set(key, { user: applicant, companyName: '', jobs: new Set() });
      }
      const job = jobMeta.get(app.jobId.toString());
      if (job?.title) byCandidate.get(key).jobs.add(job.title);
      if (job?.companyName && !byCandidate.get(key).companyName) {
        byCandidate.get(key).companyName = job.companyName;
      }
    });

    const result = [...byCandidate.values()]
      .map((c) => ({
        ...c.user.toObject(),
        companyName: c.companyName,
        appliedJobs: [...c.jobs],
      }))
      .sort((a, b) => (a.fullName || '').localeCompare(b.fullName || ''));

    sendResponse(res, 200, true, 'Candidates retrieved', result);
  } catch (err) {
    console.error('getCandidates:', err);
    sendResponse(res, 500, false, err.message);
  }
};

module.exports = {
  getConversations,
  getOrCreateConversation,
  getMessages,
  sendMessage,
  markRead,
  getRecruiters,
  getCandidates,
};
