/**
 * aiChatController — API logic for the AI Career Assistant.
 *
 * POST   /api/ai-chat/message         → send a message, get an AI reply (optional auth)
 * POST   /api/ai-chat/message/stream  → same, streamed via SSE (ChatGPT-style)
 * GET    /api/ai-chat/conversations   → list MY conversations (auth)
 * POST   /api/ai-chat/conversations   → start a new conversation (auth)
 * GET    /api/ai-chat/conversations/:conversationId → reopen one (auth, owner only)
 * PUT    /api/ai-chat/conversations/:conversationId → rename (auth, owner only)
 * DELETE /api/ai-chat/conversations/:conversationId → delete (auth, owner only)
 * GET    /api/ai-chat/history   → my latest conversation's messages (auth, legacy)
 * DELETE /api/ai-chat/history   → clear my conversations (auth, legacy)
 * GET    /api/ai-chat/status    → assistant availability (public)
 *
 * Validation, empty-message handling, AI-unavailable mapping (503),
 * role-aware context and per-user history persistence live here.
 *
 * SECURITY: every conversation lookup is scoped to `req.user.userId` from the
 * verified JWT. A conversationId supplied by the client is only ever used to
 * find a document that ALSO belongs to that user — a foreign id simply 404s.
 */

const AiChatSession = require('../models/AiChatSession');
const {
  generateReply,
  prepareChat,
  completeWithMessages,
  createChatStream,
  getProvider,
  isConfigured,
  AIUnavailableError,
  MESSAGE_MAX_LENGTH,
} = require('../services/aiChatService');

const HISTORY_WINDOW = 12; // prior messages accepted from clients
const TITLE_LENGTH = 60;

// ── Helpers ──────────────────────────────────────────────────────────────────
const sanitizeHistory = (raw) => {
  if (raw == null) return [];
  if (!Array.isArray(raw)) return null; // signals invalid input
  return raw
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, MESSAGE_MAX_LENGTH),
    }))
    .filter((m) => m.content.length > 0)
    .slice(-HISTORY_WINDOW);
};

const isValidObjectId = (id) => typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);

/** Load a conversation ONLY if it belongs to this user. */
const loadOwnedConversation = async (conversationId, userId) => {
  if (!isValidObjectId(conversationId)) return null;
  return AiChatSession.findOne({ _id: conversationId, userId });
};

/** New conversation for this user (optionally seeded with a title). */
const newConversation = (userId, title) =>
  new AiChatSession({ userId, title: title || 'New conversation', messages: [] });

/** Auto-title: first user message, cut at a word boundary. */
const titleFromMessage = (message) => {
  const clean = String(message).replace(/\s+/g, ' ').trim();
  if (clean.length <= TITLE_LENGTH) return clean || 'New conversation';
  return `${clean.slice(0, TITLE_LENGTH).replace(/\s\S*$/, '')}…`;
};

const serializeConversation = (doc) => ({
  id: doc._id,
  title: doc.title || 'New conversation',
  messageCount: doc.messages.length,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

const serializeMessages = (doc) =>
  doc ? doc.messages.map((m) => ({ role: m.role, content: m.content, createdAt: m.createdAt })) : [];

/**
 * Shared request validation for /message and /message/stream.
 * @returns {{ error?: object, message?: string, clientHistory?: Array, conversationId?: string|null }}
 */
const validateMessageBody = (body = {}) => {
  if (typeof body.message !== 'string' || !body.message.trim()) {
    return {
      error: {
        status: 400,
        payload: {
          success: false,
          code: 'EMPTY_MESSAGE',
          message: 'Please enter a message before sending.',
        },
      },
    };
  }
  const message = body.message.trim();
  if (message.length > MESSAGE_MAX_LENGTH) {
    return {
      error: {
        status: 400,
        payload: {
          success: false,
          code: 'MESSAGE_TOO_LONG',
          message: `Message must be ${MESSAGE_MAX_LENGTH} characters or fewer.`,
        },
      },
    };
  }
  const clientHistory = sanitizeHistory(body.history);
  if (clientHistory === null) {
    return {
      error: {
        status: 400,
        payload: {
          success: false,
          code: 'INVALID_HISTORY',
          message: 'Conversation history must be a list of messages.',
        },
      },
    };
  }
  const conversationId =
    body.conversationId == null || body.conversationId === '' ? null : body.conversationId;
  if (conversationId !== null && !isValidObjectId(conversationId)) {
    return {
      error: {
        status: 400,
        payload: { success: false, code: 'INVALID_CONVERSATION', message: 'Unknown conversation.' },
      },
    };
  }
  return { message, clientHistory, conversationId };
};

const errorPayloadFor = (error) => {
  if (error instanceof AIUnavailableError || error?.code === 'AI_UNAVAILABLE') {
    return { status: 503, payload: { success: false, code: 'AI_UNAVAILABLE', message: error.message } };
  }
  console.error('aiChat error:', error);
  return {
    status: 500,
    payload: {
      success: false,
      code: 'AI_ERROR',
      message: 'Something went wrong while contacting the AI assistant. Please try again.',
    },
  };
};

/**
 * Resolve the conversation a signed-in user is writing to.
 * - client sent an id → must be theirs (else 404)
 * - otherwise → their most recent conversation, or a brand-new one
 * Guests always get `session = null` (browser-only history).
 */
const resolveConversation = async (userId, conversationId) => {
  if (!userId) return { session: null, priorHistory: null };
  if (conversationId) {
    const existing = await loadOwnedConversation(conversationId, userId);
    if (!existing) return { notFound: true };
    return { session: existing, priorHistory: existing.messages.map((m) => ({ role: m.role, content: m.content })) };
  }
  let session = await AiChatSession.findOne({ userId }).sort({ updatedAt: -1 });
  if (!session) session = newConversation(userId);
  return {
    session,
    priorHistory: session.messages.map((m) => ({ role: m.role, content: m.content })),
  };
};

// ── POST /api/ai-chat/message ────────────────────────────────────────────────
const sendMessage = async (req, res) => {
  try {
    const valid = validateMessageBody(req.body || {});
    if (valid.error) return res.status(valid.error.status).json(valid.error.payload);
    const { message, clientHistory, conversationId } = valid;

    const userId = req.user?.userId || null;

    // Signed-in users: server-stored history is authoritative (clients cannot
    // inject another user's context). Guests: browser-supplied history only.
    const resolved = await resolveConversation(userId, conversationId);
    if (resolved.notFound) {
      return res.status(404).json({ success: false, code: 'CONVERSATION_NOT_FOUND', message: 'Conversation not found.' });
    }
    const { session, priorHistory } = resolved;
    const historyForAI = userId ? priorHistory : clientHistory;

    // ── Generate reply (role-aware, DB-backed context, OpenAI) ────────────
    const { reply, role, contextUsed } = await generateReply({
      user: userId ? { userId, role: req.user.role } : null,
      message,
      history: historyForAI,
    });

    // ── Persist history for signed-in users ───────────────────────────────
    let conversation = null;
    if (session) {
      try {
        if (session.messages.length === 0) session.title = titleFromMessage(message);
        session.appendMessage('user', message);
        session.appendMessage('assistant', reply);
        const saved = await session.save();
        conversation = serializeConversation(saved);
      } catch (err) {
        console.warn('aiChat history save failed:', err.message); // reply still returns
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        reply,
        role: role || 'guest',
        contextUsed,
        conversation,
        ...(userId ? {} : { historyHint: 'guest' }),
      },
    });
  } catch (error) {
    const { status, payload } = errorPayloadFor(error);
    return res.status(status).json(payload);
  }
};

// ── POST /api/ai-chat/message/stream ────────────────────────────────────────
// ChatGPT-style Server-Sent Events:
//   data: {type:'meta',  role, contextUsed, conversation}
//   data: {type:'delta', text:'…'}        (repeated)
//   data: {type:'done'}
//   data: {type:'error', message}
// Validation/auth/config failures are returned as normal JSON BEFORE the
// stream starts (400/503/500), so the client can show a regular error.
const sendMessageStream = async (req, res) => {
  const valid = validateMessageBody(req.body || {});
  if (valid.error) return res.status(valid.error.status).json(valid.error.payload);
  const { message, clientHistory, conversationId } = valid;

  const userId = req.user?.userId || null;
  try {
    const resolved = await resolveConversation(userId, conversationId);
    if (resolved.notFound) {
      return res.status(404).json({ success: false, code: 'CONVERSATION_NOT_FOUND', message: 'Conversation not found.' });
    }
    const { session, priorHistory } = resolved;
    const historyForAI = userId ? priorHistory : clientHistory;

    // Build authorised context + messages (no OpenAI call yet)
    const { messages, role, contextUsed } = await prepareChat({
      user: userId ? { userId, role: req.user.role } : null,
      message,
      history: historyForAI,
    });

    // Start the upstream stream; if the upstream cannot stream, fall back to
    // a single completion so the UX degrades to one quick reply, not an error.
    let stream = null;
    let fallbackText = null;
    try {
      stream = await createChatStream(messages);
    } catch (err) {
      if (err instanceof AIUnavailableError || err?.code === 'AI_UNAVAILABLE') {
        const { status, payload } = errorPayloadFor(err);
        return res.status(status).json(payload);
      }
      fallbackText = await completeWithMessages(messages); // may throw AIUnavailable
    }

    // ── Stream to client ──────────────────────────────────────────────────
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    res.flushHeaders?.();

    const sendEvent = (obj) => {
      try { res.write(`data: ${JSON.stringify(obj)}\n\n`); } catch { /* client gone */ }
    };
    const clientGone = () => res.destroyed || res.writableEnded;

    sendEvent({ type: 'meta', role, contextUsed, assistantName: 'Career AI Assistant' });

    let full = '';
    try {
      if (fallbackText != null) {
        full = fallbackText;
        sendEvent({ type: 'delta', text: full });
      } else if (stream) {
        for await (const chunk of stream) {
          if (clientGone()) break;
          const delta = chunk.choices?.[0]?.delta?.content || '';
          if (delta) {
            full += delta;
            sendEvent({ type: 'delta', text: delta });
          }
        }
      }
    } catch (streamErr) {
      console.warn('aiChat stream interrupted:', streamErr.message);
      sendEvent({
        type: 'error',
        message: full
          ? 'The AI service was interrupted. The reply may be incomplete.'
          : 'The AI assistant is temporarily unavailable. Please try again in a few moments.',
      });
      return res.end();
    }

    if (clientGone()) return; // client aborted — do not persist a partial reply

    if (!full.trim()) {
      sendEvent({
        type: 'error',
        message: 'The AI assistant returned an empty response. Please try again.',
      });
      return res.end();
    }

    // ── Persist history for signed-in users (completed replies only) ──────
    let conversation = null;
    if (session) {
      try {
        if (session.messages.length === 0) session.title = titleFromMessage(message);
        session.appendMessage('user', message);
        session.appendMessage('assistant', full.trim());
        const saved = await session.save();
        conversation = serializeConversation(saved);
      } catch (err) {
        console.warn('aiChat history save failed:', err.message);
      }
    }

    sendEvent({ type: 'done', conversation });
    res.end();
  } catch (error) {
    const { status, payload } = errorPayloadFor(error);
    if (!res.headersSent) {
      return res.status(status).json(payload);
    }
    try {
      res.write(`data: ${JSON.stringify({ type: 'error', message: payload.message })}\n\n`);
      res.end();
    } catch { /* client gone */ }
  }
};

// ── GET /api/ai-chat/conversations ───────────────────────────────────────────
const listConversations = async (req, res) => {
  try {
    const docs = await AiChatSession.find({ userId: req.user.userId })
      .sort({ updatedAt: -1 })
      .limit(50)
      .select('title messages createdAt updatedAt');
    return res.status(200).json({
      success: true,
      data: { conversations: docs.map(serializeConversation) },
    });
  } catch (error) {
    console.error('aiChat listConversations error:', error);
    return res.status(500).json({ success: false, message: 'Could not load conversations.' });
  }
};

// ── POST /api/ai-chat/conversations ──────────────────────────────────────────
const createConversation = async (req, res) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 80) : '';
    const doc = await newConversation(req.user.userId, title).save();
    return res.status(201).json({ success: true, data: { conversation: serializeConversation(doc) } });
  } catch (error) {
    console.error('aiChat createConversation error:', error);
    return res.status(500).json({ success: false, message: 'Could not create a conversation.' });
  }
};

// ── GET /api/ai-chat/conversations/:conversationId ───────────────────────────
const getConversation = async (req, res) => {
  try {
    const doc = await loadOwnedConversation(req.params.conversationId, req.user.userId);
    if (!doc) {
      return res.status(404).json({ success: false, code: 'CONVERSATION_NOT_FOUND', message: 'Conversation not found.' });
    }
    return res.status(200).json({
      success: true,
      data: { conversation: serializeConversation(doc), messages: serializeMessages(doc) },
    });
  } catch (error) {
    console.error('aiChat getConversation error:', error);
    return res.status(500).json({ success: false, message: 'Could not load the conversation.' });
  }
};

// ── PUT /api/ai-chat/conversations/:conversationId (rename) ──────────────────
const renameConversation = async (req, res) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    if (!title) {
      return res.status(400).json({ success: false, code: 'EMPTY_TITLE', message: 'Please provide a new title.' });
    }
    if (title.length > 80) {
      return res.status(400).json({ success: false, code: 'TITLE_TOO_LONG', message: 'Title must be 80 characters or fewer.' });
    }
    const doc = await loadOwnedConversation(req.params.conversationId, req.user.userId);
    if (!doc) {
      return res.status(404).json({ success: false, code: 'CONVERSATION_NOT_FOUND', message: 'Conversation not found.' });
    }
    doc.title = title;
    const saved = await doc.save();
    return res.status(200).json({ success: true, data: { conversation: serializeConversation(saved) } });
  } catch (error) {
    console.error('aiChat renameConversation error:', error);
    return res.status(500).json({ success: false, message: 'Could not rename the conversation.' });
  }
};

// ── DELETE /api/ai-chat/conversations/:conversationId ────────────────────────
const deleteConversation = async (req, res) => {
  try {
    // Scoped delete: only this user's document can ever be removed.
    const result = await AiChatSession.deleteOne({ _id: req.params.conversationId, userId: req.user.userId });
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, code: 'CONVERSATION_NOT_FOUND', message: 'Conversation not found.' });
    }
    return res.status(200).json({ success: true, message: 'Conversation deleted.' });
  } catch (error) {
    console.error('aiChat deleteConversation error:', error);
    return res.status(500).json({ success: false, message: 'Could not delete the conversation.' });
  }
};

// ── GET /api/ai-chat/history (legacy: newest conversation) ───────────────────
const getHistory = async (req, res) => {
  try {
    const session = await AiChatSession.findOne({ userId: req.user.userId }).sort({ updatedAt: -1 });
    return res.status(200).json({
      success: true,
      data: {
        messages: serializeMessages(session),
        conversation: session ? serializeConversation(session) : null,
        updatedAt: session?.updatedAt || null,
      },
    });
  } catch (error) {
    console.error('aiChat getHistory error:', error);
    return res.status(500).json({
      success: false,
      message: 'Could not load chat history. Please try again.',
    });
  }
};

// ── DELETE /api/ai-chat/history (legacy: clear everything) ───────────────────
const clearHistory = async (req, res) => {
  try {
    await AiChatSession.deleteMany({ userId: req.user.userId });
    return res.status(200).json({ success: true, message: 'Chat history cleared.' });
  } catch (error) {
    console.error('aiChat clearHistory error:', error);
    return res.status(500).json({
      success: false,
      message: 'Could not clear chat history. Please try again.',
    });
  }
};

// ── GET /api/ai-chat/status ──────────────────────────────────────────────────
const getStatus = async (req, res) => {
  const provider = getProvider();
  return res.status(200).json({
    success: true,
    data: {
      configured: !!provider,
      provider: provider ? provider.name : null,
      model: provider ? provider.model : null,
      assistantName: 'Career AI Assistant',
    },
  });
};

module.exports = {
  sendMessage,
  sendMessageStream,
  listConversations,
  createConversation,
  getConversation,
  renameConversation,
  deleteConversation,
  getHistory,
  clearHistory,
  getStatus,
};
