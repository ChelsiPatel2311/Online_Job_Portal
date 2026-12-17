//   dotenv MUST be loaded first before any other require
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const express    = require('express');
const cors       = require('cors');
const path       = require('path');
const http       = require('http');
const { Server } = require('socket.io');

const connectDB         = require('./config/db');
const errorMiddleware   = require('./middleware/errorMiddleware');
const seedAdmin         = require('./utils/seedAdmin');
const rateLimit         = require('./middleware/rateLimitMiddleware');

// ── App + HTTP server + Socket.IO ─────────────────────────────────────────────
const app        = express();
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin:      process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods:     ['GET', 'POST'],
  },
});

// Make io accessible in controllers via req.io
app.set('io', io);

// Connect to MongoDB then seed admin
connectDB().then(() => {
  seedAdmin();
  // 24h interview reminders (in-process scheduler, no extra dependency)
  require('./services/interviewReminderService').startInterviewReminders();
  // Job deadline monitor: expired-but-unfilled jobs → email the recruiter to
  // renew with a new date (repeats after every renewal that also expires).
  require('./services/jobExpiryService').startJobExpiryMonitor();
});

// Verify email transporter on startup (non-blocking)
const { verifyTransporter } = require('./utils/sendEmail');
verifyTransporter();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
  origin:       process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials:  true,
  methods:      ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files as static
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth',           require('./routes/authRoutes'));
app.use('/api/profile',        require('./routes/profileRoutes'));
app.use('/api/jobs',           require('./routes/jobRoutes'));
app.use('/api/applications',   require('./routes/applicationRoutes'));
app.use('/api/interviews',     require('./routes/interviewRoutes'));
app.use('/api/admin',          require('./routes/adminRoutes'));
app.use('/api/recruiter',      require('./routes/recruiterRoutes'));
app.use('/api/coordinator',    require('./routes/coordinatorRoutes'));
app.use('/api/notifications',  require('./routes/notificationRoutes'));
app.use('/api/reports',        require('./routes/reportRoutes'));
app.use('/api/complaints',     require('./routes/complaintRoutes'));
app.use('/api/announcements',  require('./routes/announcementRoutes'));
app.use('/api/learning',       require('./routes/learningRoutes'));
app.use('/api/quizzes',        require('./routes/quizRoutes'));
app.use('/api/contact',        require('./routes/contactRoutes'));
app.use('/api/drive-requests', require('./routes/driveRequestRoutes'));
app.use('/api/resumes',        require('./routes/resumeRoutes'));
// POST /api/chat — spec-named alias for the AI assistant (message + history →
// AI reply). Declared BEFORE the messaging router so the exact path is handled
// here while /api/chat/conversations etc. keep working unchanged.
app.post(
  '/api/chat',
  rateLimit({ windowMs: 60_000, max: 20 }),
  require('./middleware/optionalAuthMiddleware'),
  require('./controllers/aiChatController').sendMessage
);
app.use('/api/chat',           require('./routes/chatRoutes'));
app.use('/api/ai-chat',        require('./routes/aiChatRoutes'));   // AI Career Assistant
app.use('/api/jobs-match',     require('./routes/jobMatchingRoutes'));
app.use('/api/stats',          require('./routes/statsRoutes'));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(errorMiddleware);

// ─── Socket.IO — Real-time chat ───────────────────────────────────────────────
const Conversation = require('./models/Conversation');
const Message      = require('./models/Message');
const jwt          = require('jsonwebtoken');
const User         = require('./models/User');

// Map of userId → Set of socketIds (one user can have multiple tabs)
const onlineUsers = new Map();

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication error'));
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user    = await User.findById(decoded.userId).select('fullName email role');
    if (!user) return next(new Error('User not found'));
    socket.user = { userId: decoded.userId, fullName: user.fullName, role: user.role };
    next();
  } catch {
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  const userId = socket.user.userId;

  // Track online status
  if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
  onlineUsers.get(userId).add(socket.id);

  // Broadcast online status to everyone
  io.emit('user:online', { userId, online: true });

  // ── Join a conversation room ─────────────────────────────────────────────
  socket.on('chat:join', async ({ convId }) => {
    try {
      const conv = await Conversation.findOne({
        _id: convId, participants: userId,
      });
      if (!conv) return;
      socket.join(`conv:${convId}`);

      // Mark messages as read on join
      await Message.updateMany(
        { conversationId: convId, receiverId: userId, isRead: false },
        { isRead: true, readAt: new Date() }
      );
      conv.unreadCount = conv.unreadCount || new Map();
      conv.unreadCount.set(userId, 0);
      await conv.save();

      // Notify sender that messages were read
      socket.to(`conv:${convId}`).emit('chat:read', { convId, readBy: userId });
    } catch (err) {
      console.error('chat:join error', err.message);
    }
  });

  // ── Leave a conversation room ────────────────────────────────────────────
  socket.on('chat:leave', ({ convId }) => {
    socket.leave(`conv:${convId}`);
  });

  // ── Send a message ───────────────────────────────────────────────────────
  socket.on('chat:message', async ({ convId, content }) => {
    try {
      if (!content || !content.trim()) return;

      const conv = await Conversation.findOne({
        _id: convId, participants: userId,
      });
      if (!conv) return;

      const receiverId = conv.participants.find(
        (p) => p.toString() !== userId
      );

      const message = await Message.create({
        conversationId: convId,
        senderId:       userId,
        receiverId,
        content:        content.trim(),
      });

      // Update conversation meta
      conv.lastMessage   = content.trim().substring(0, 100);
      conv.lastMessageAt = new Date();
      if (!conv.unreadCount) conv.unreadCount = new Map();
      const prev = conv.unreadCount.get(receiverId.toString()) || 0;
      conv.unreadCount.set(receiverId.toString(), prev + 1);
      await conv.save();

      const populated = await message.populate([
        { path: 'senderId',   select: 'fullName role' },
        { path: 'receiverId', select: 'fullName role' },
      ]);

      // Deliver to everyone in the conversation room
      io.to(`conv:${convId}`).emit('chat:message', populated);

      // If receiver is online but NOT in this room, send a notification ping
      if (onlineUsers.has(receiverId.toString())) {
        onlineUsers.get(receiverId.toString()).forEach((sid) => {
          io.to(sid).emit('chat:notification', {
            convId,
            from:    socket.user.fullName,
            preview: content.trim().substring(0, 60),
          });
        });
      }
    } catch (err) {
      console.error('chat:message error', err.message);
    }
  });

  // ── Typing indicator ─────────────────────────────────────────────────────
  socket.on('chat:typing', ({ convId, isTyping }) => {
    socket.to(`conv:${convId}`).emit('chat:typing', {
      userId,
      name: socket.user.fullName,
      isTyping,
    });
  });

  // ── Disconnect ───────────────────────────────────────────────────────────
  socket.on('disconnect', () => {
    const sockets = onlineUsers.get(userId);
    if (sockets) {
      sockets.delete(socket.id);
      if (sockets.size === 0) {
        onlineUsers.delete(userId);
        io.emit('user:online', { userId, online: false });
      }
    }
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT, 10) || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  console.log(`   API:    http://localhost:${PORT}/api`);
  console.log(`   Health: http://localhost:${PORT}/health`);
  console.log(`   Socket.IO: enabled`);
});

httpServer.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n Port ${PORT} is already in use.`);
    process.exit(1);
  } else {
    console.error('Server error:', err);
    process.exit(1);
  }
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err.message);
  httpServer.close(() => process.exit(1));
});

module.exports = app;
