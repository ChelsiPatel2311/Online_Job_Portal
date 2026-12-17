import React, { useState, useRef, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import MarkdownRenderer from './MarkdownRenderer';
import {
  FaComments,
  FaPaperPlane,
  FaMinus,
  FaTimes,
  FaStop,
  FaExclamationTriangle,
  FaPlus,
  FaHistory,
  FaExpand,
  FaCompress,
  FaCopy,
  FaCheck,
  FaRedo,
  FaPen,
  FaTrash,
} from 'react-icons/fa';

/**
 * AIChatWidget — floating "Career AI Assistant" chat for every page.
 *
 * ChatGPT/Gemini-style UX:
 * • Replies stream in token-by-token (SSE) with a Stop button.
 * • Auto-growing textarea: Enter sends, Shift+Enter adds a newline.
 * • New Chat + conversation history (reopen / rename / delete) for
 *   signed-in users; guests keep a single local conversation.
 * • Copy Response and Regenerate Response actions on assistant replies.
 * • Markdown replies (headings, lists, tables, code blocks) rendered by
 *   MarkdownRenderer — real elements, never injected HTML.
 * • Minimize / maximize / close: minimize keeps the conversation, ✕ ends it.
 *
 * The widget uses its own axios/fetch channel so an expired token can never
 * trigger the app-wide 401 redirect just because someone opened the chat.
 * The OpenAI key lives only on the server — the widget only talks to the
 * portal API.
 */

const GUEST_HISTORY_KEY = 'aiCareerAssistant.history.v1';
const MAX_GUEST_MESSAGES = 40;

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

// Dedicated HTTP client: the shared axiosInstance hard-redirects to /login on
// any 401, which would log users out merely for opening the chat bubble.
const chatApi = axios.create({ baseURL: API_BASE_URL, headers: { 'Content-Type': 'application/json' } });
chatApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const SUGGESTIONS = {
  guest: [
    'How do I create a profile and apply for jobs?',
    'What jobs are currently active?',
    'How do I prepare my resume for my first job?',
    'How can I prepare for an interview?',
  ],
  seeker: [
    'What is the status of my applications?',
    'Do I have any upcoming interviews?',
    'How can I improve my resume?',
    'Give me tips for my next interview',
  ],
  recruiter: [
    'How do I post a new job?',
    'How many applications did my jobs get?',
    'When are my scheduled interviews?',
    'How do I shortlist candidates?',
  ],
  coordinator: [
    'Show my upcoming placement drives',
    'What are the eligibility criteria for drives?',
    'How do I create a new placement drive?',
  ],
  admin: [
    'Give me a platform overview',
    'How do I verify a recruiter?',
    'What are the current portal statistics?',
  ],
};

const suggestionGroupFor = (role) => {
  if (!role) return 'guest';
  if (role === 'jobseeker' || role === 'student') return 'seeker';
  if (role === 'recruiter') return 'recruiter';
  if (role === 'coordinator') return 'coordinator';
  if (role === 'admin') return 'admin';
  return 'guest';
};

const welcomeMessage = (user) => {
  const name = user?.fullName ? ` ${user.fullName.split(' ')[0]}` : '';
  const base = `Hi${name}! I'm Career AI Assistant. I can help you search jobs and internships, check eligibility, polish your resume, ace interviews, and find your way around the portal.`;
  const personal = user
    ? ' I can also use your portal data — your applications, interviews, and role-specific details — to answer more precisely.'
    : ' You can browse general career tips as a guest; sign in to get help with your own applications and interviews.';
  return base + personal;
};

const loadGuestHistory = () => {
  try {
    const raw = localStorage.getItem(GUEST_HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-MAX_GUEST_MESSAGES);
  } catch {
    return [];
  }
};

const saveGuestHistory = (messages) => {
  try {
    localStorage.setItem(
      GUEST_HISTORY_KEY,
      JSON.stringify(messages.filter((m) => m.content).slice(-MAX_GUEST_MESSAGES))
    );
  } catch {
    /* storage full or blocked — history is best-effort for guests */
  }
};

const httpErrorFrom = async (res) => {
  const data = await res.json().catch(() => null);
  return {
    status: res.status,
    code: data?.code,
    message:
      data?.message ||
      (res.status === 503
        ? 'The AI service is temporarily unavailable. Please try again in a few moments.'
        : 'Something went wrong while sending your message. Please try again.'),
  };
};

const AIChatWidget = () => {
  const { user } = useContext(AuthContext) || {};

  const [open, setOpen] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState(null);
  const [aiConfigured, setAiConfigured] = useState(true);
  const [historyLoaded, setHistoryLoaded] = useState(false);

  // Conversation history (signed-in users)
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null); // null = guest/local or brand-new
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  // Per-message affordances
  const [copiedKey, setCopiedKey] = useState(null);

  const messagesRef = useRef(null);
  const textareaRef = useRef(null);
  const streamingRef = useRef(false);
  const abortRef = useRef(null);

  // ── Open / close / minimize / maximize ────────────────────────────────────
  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const openChat = () => {
    setOpen(true);
    setError(null);
  };

  const minimizeChat = () => {
    stopStreaming();
    setOpen(false); // conversation preserved
  };

  const closeChat = () => {
    stopStreaming();
    setOpen(false);
    setMaximized(false);
    setShowHistory(false);
    setMessages([]); // ✕ ends the conversation…
    setInput('');
    setError(null);
    setActiveId(null);
    try {
      localStorage.removeItem(GUEST_HISTORY_KEY);
    } catch { /* ignore */ }
    if (user) {
      // Best-effort: clear server-side history for this user (legacy endpoint
      // clears all their conversations, matching "end conversation").
      chatApi.delete('/ai-chat/history').catch(() => { /* offline — server keeps it */ });
      setConversations([]);
    }
  };

  // ── Conversation history (signed-in) ──────────────────────────────────────
  const refreshConversations = useCallback(() => {
    if (!user) return Promise.resolve();
    return chatApi
      .get('/ai-chat/conversations')
      .then((res) => setConversations(res.data?.data?.conversations || []))
      .catch(() => { /* history list is non-critical */ });
  }, [user]);

  const loadConversation = useCallback((id) => {
    return chatApi
      .get(`/ai-chat/conversations/${id}`)
      .then((res) => {
        const data = res.data?.data || {};
        const msgs = (data.messages || []).map((m) => ({ role: m.role, content: m.content }));
        setMessages(msgs.length ? msgs : [{ role: 'assistant', content: welcomeMessage(null) }]);
        setActiveId(id);
        setShowHistory(false);
        setError(null);
      })
      .catch(() => setError('Could not open that conversation. It may have been deleted.'));
  }, []);

  const startNewChat = useCallback(() => {
    stopStreaming();
    setMessages([]);
    setInput('');
    setError(null);
    setShowHistory(false);
    try {
      localStorage.removeItem(GUEST_HISTORY_KEY);
    } catch { /* ignore */ }
    if (!user) {
      setActiveId(null);
      return;
    }
    chatApi
      .post('/ai-chat/conversations', {})
      .then((res) => {
        const conv = res.data?.data?.conversation;
        setActiveId(conv?.id || null);
        refreshConversations();
      })
      .catch(() => {
        // Creating failed — fall back to the default (latest) conversation.
        setActiveId(null);
      });
  }, [user, stopStreaming, refreshConversations]);

  const beginRename = (conv) => {
    setRenamingId(conv.id);
    setRenameValue(conv.title || '');
  };

  const submitRename = async (id) => {
    const title = renameValue.trim();
    setRenamingId(null);
    if (!title) return;
    try {
      await chatApi.put(`/ai-chat/conversations/${id}`, { title });
      await refreshConversations();
    } catch {
      setError('Could not rename that conversation.');
    }
  };

  const removeConversation = async (id) => {
    try {
      await chatApi.delete(`/ai-chat/conversations/${id}`);
      if (id === activeId) {
        setActiveId(null);
        setMessages([]);
      }
      await refreshConversations();
    } catch {
      setError('Could not delete that conversation.');
    }
  };

  // ── First open: availability + restore ────────────────────────────────────
  useEffect(() => {
    if (!open || historyLoaded) return;
    let cancelled = false;

    chatApi
      .get('/ai-chat/status')
      .then((res) => {
        if (!cancelled && res.data?.data) setAiConfigured(!!res.data.data.configured);
      })
      .catch(() => { /* status is advisory only */ });

    if (user) {
      // Signed-in: restore newest conversation + list history
      Promise.all([
        chatApi.get('/ai-chat/history').catch(() => null),
        chatApi.get('/ai-chat/conversations').catch(() => null),
      ])
        .then(([histRes, listRes]) => {
          if (cancelled) return;
          const convs = listRes?.data?.data?.conversations || [];
          setConversations(convs);
          const hist = histRes?.data?.data;
          const serverMessages = hist?.messages || [];
          if (serverMessages.length) {
            setMessages(serverMessages.map((m) => ({ role: m.role, content: m.content })));
            setActiveId(hist.conversation?.id || null);
          }
        })
        .finally(() => !cancelled && setHistoryLoaded(true));
    } else {
      const local = loadGuestHistory();
      if (local.length) setMessages(local);
      setHistoryLoaded(true);
    }

    return () => { cancelled = true; };
  }, [open, historyLoaded, user]);

  // Welcome message once history is settled
  useEffect(() => {
    if (open && historyLoaded && messages.length === 0) {
      setMessages([{ role: 'assistant', content: welcomeMessage(user) }]);
    }
  }, [open, historyLoaded, messages.length, user]);

  // Persist guest history (also captures streamed partials for reload safety)
  useEffect(() => {
    if (!user && historyLoaded && messages.length) saveGuestHistory(messages);
  }, [messages, user, historyLoaded]);

  // Auto-scroll
  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages, streaming, open]);

  // Auto-grow textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [input]);

  // Focus on open
  useEffect(() => {
    if (open && textareaRef.current) textareaRef.current.focus();
  }, [open]);

  // Escape minimizes the panel
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // ── Helpers for send ──────────────────────────────────────────────────────
  const replaceAssistant = (nextContent) => {
    setMessages((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i >= 0; i -= 1) {
        if (next[i].role === 'assistant') {
          next[i] = { ...next[i], content: nextContent };
          break;
        }
      }
      return next;
    });
  };

  /** Pre-stream failure: drop the pending exchange, restore input, show error. */
  const failBeforeReply = (message, restoreText) => {
    setError(message);
    setMessages((prev) => {
      let next = [...prev];
      const tail = next[next.length - 1];
      if (tail?.role === 'assistant' && !tail.content) next = next.slice(0, -1);
      if (next[next.length - 1]?.role === 'user') next = next.slice(0, -1);
      return next;
    });
    if (restoreText) setInput(restoreText);
  };

  /** Mid-stream failure: keep whatever arrived, show error (no retry copy). */
  const failDuringReply = (message) => {
    if (message) setError(message);
    setMessages((prev) => {
      const next = [...prev];
      const tail = next[next.length - 1];
      if (tail?.role === 'assistant' && !tail.content) next.pop();
      return next;
    });
  };

  // ── Send (streaming with non-stream fallback) ─────────────────────────────
  const send = useCallback(
    async (textArg, historyOverride) => {
      const text = String(textArg ?? input).trim();
      if (!text || streamingRef.current) return; // empty messages are ignored

      const history = (historyOverride ?? messages)
        .filter((m) => m.content)
        .map((m) => ({ role: m.role, content: m.content }));

      streamingRef.current = true;
      setStreaming(true);
      setError(null);
      setInput('');
      setMessages((prev) => [
        ...prev,
        { role: 'user', content: text },
        { role: 'assistant', content: '' },
      ]);

      const controller = new AbortController();
      abortRef.current = controller;
      let assistantContent = '';

      const appendDelta = (chunk) => {
        assistantContent += chunk;
        replaceAssistant(assistantContent);
      };

      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE_URL}/ai-chat/message/stream`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            message: text,
            history,
            ...(activeId ? { conversationId: activeId } : {}),
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const err = await httpErrorFrom(res);
          throw { phase: 'pre', ...err }; // eslint-disable-line no-throw-literal
        }

        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('text/event-stream')) {
          // Endpoint answered with plain JSON (fallback deployment) — accept it.
          const data = await res.json().catch(() => null);
          if (data?.success && data.data?.reply) {
            appendDelta(data.data.reply);
          } else {
            throw { phase: 'pre', status: res.status, message: data?.message || 'Unexpected server response.' }; // eslint-disable-line no-throw-literal
          }
        } else {
          // ── Parse Server-Sent Events ──
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let streamError = null;
          let doneConv = null;

          // eslint-disable-next-line no-constant-condition
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const events = buffer.split('\n\n');
            buffer = events.pop();
            for (const rawEvent of events) {
              const line = rawEvent.trim();
              if (!line.startsWith('data:')) continue;
              const payload = line.slice(5).trim();
              if (payload === '[DONE]') continue;
              let evt;
              try {
                evt = JSON.parse(payload);
              } catch {
                continue;
              }
              if (evt.type === 'delta' && evt.text) appendDelta(evt.text);
              else if (evt.type === 'error') streamError = evt.message;
              else if (evt.type === 'done') doneConv = evt.conversation || doneConv;
            }
          }

          if (streamError) {
            throw { phase: assistantContent ? 'mid' : 'pre', status: 503, message: streamError }; // eslint-disable-line no-throw-literal
          }
          if (!assistantContent.trim()) {
            throw { phase: 'pre', status: 502, message: 'The AI assistant returned an empty response. Please try again.' }; // eslint-disable-line no-throw-literal
          }

          // Track the server-assigned conversation (first message creates it)
          if (doneConv?.id) {
            setActiveId((prev) => prev || doneConv.id);
            refreshConversations();
          }
        }
      } catch (err) {
        if (err?.name === 'AbortError') {
          // User pressed Stop — keep whatever arrived; drop an empty bubble.
          if (!assistantContent) failDuringReply(null);
        } else if (err?.phase) {
          if (err.phase === 'mid') {
            failDuringReply(err.message || 'The AI service was interrupted.');
          } else {
            failBeforeReply(err.message, text);
          }
        } else {
          // Network-level failure — try the plain JSON endpoint once, then give
          // up with a clear message.
          try {
            const fallback = await chatApi.post('/ai-chat/message', {
              message: text,
              history,
              ...(activeId ? { conversationId: activeId } : {}),
            });
            const reply = fallback.data?.data?.reply;
            if (reply) {
              replaceAssistant(reply);
              const conv = fallback.data?.data?.conversation;
              if (conv?.id) {
                setActiveId((prev) => prev || conv.id);
                refreshConversations();
              }
            } else {
              throw new Error('empty');
            }
          } catch (fallbackErr) {
            const status = fallbackErr.response?.status;
            const serverMessage = fallbackErr.response?.data?.message;
            if (!fallbackErr.response) {
              failBeforeReply(
                'Cannot reach the portal server. Please check your connection and try again.',
                text
              );
            } else if (status === 429) {
              failBeforeReply(serverMessage || 'Too many messages. Please wait a moment and try again.', text);
            } else if (status === 503) {
              failBeforeReply(
                serverMessage ||
                  'The AI service is temporarily unavailable. Please try again in a few moments.',
                text
              );
            } else {
              failBeforeReply(
                serverMessage || 'Something went wrong while sending your message. Please try again.',
                text
              );
            }
          }
        }
      } finally {
        streamingRef.current = false;
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [input, messages, activeId, refreshConversations]
  );

  // ── Copy / Regenerate ─────────────────────────────────────────────────────
  const copyResponse = async (content, key) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1600);
    } catch {
      setError('Copy is not available in this browser.');
    }
  };

  /** Regenerate: drop the last exchange and re-ask the same question. */
  const regenerate = useCallback(() => {
    if (streamingRef.current) return;
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUser) return;

    // Everything before the last user message — sent as history so the old
    // answer is truly regenerated, not reused.
    let lastUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'user') { lastUserIdx = i; break; }
    }
    const prior = messages.slice(0, lastUserIdx);
    setMessages(prior.length ? prior : [{ role: 'assistant', content: welcomeMessage(user) }]);
    setError(null);
    send(lastUser.content, prior);
  }, [messages, send, user]);

  const onSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || streamingRef.current) return;
    send();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit(e);
    }
  };

  const onSuggestion = (q) => {
    if (streamingRef.current) return;
    send(q);
  };

  const roleKey = suggestionGroupFor(user?.role);
  const suggestions = SUGGESTIONS[roleKey] || SUGGESTIONS.guest;
  const hasAsked = messages.some((m) => m.role === 'user');
  const tail = messages[messages.length - 1];
  const waitingForFirstToken = streaming && (!tail || tail.role !== 'assistant' || !tail.content);
  const lastAssistantIndex = (() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'assistant' && messages[i].content) return i;
      if (messages[i].role === 'user') return -1;
    }
    return -1;
  })();

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="aic-root">
      {open && (
        <section
          className={`aic-panel ${maximized ? 'aic-panel--max' : ''}`}
          role="dialog"
          aria-label="Career AI Assistant chat"
        >
          {/* Header */}
          <header className="aic-header">
            <div className="aic-identity">
              <span className="aic-avatar" aria-hidden="true">AI</span>
              <div className="aic-title-block">
                <h2 className="aic-title">Career AI Assistant</h2>
                <span className="aic-status">
                  {streaming ? 'Typing…' : aiConfigured ? 'Online' : 'Unavailable'}
                </span>
              </div>
            </div>
            <div className="aic-header-actions">
              <button
                type="button"
                className="aic-icon-btn"
                onClick={startNewChat}
                aria-label="Start new chat"
                title="New chat"
              >
                <FaPlus />
              </button>
              <button
                type="button"
                className={`aic-icon-btn ${showHistory ? 'aic-icon-btn--active' : ''}`}
                onClick={() => setShowHistory((v) => !v)}
                aria-label="Conversation history"
                title="History"
                aria-pressed={showHistory}
              >
                <FaHistory />
              </button>
              <button
                type="button"
                className="aic-icon-btn"
                onClick={minimizeChat}
                aria-label="Minimize chat"
                title="Minimize"
              >
                <FaMinus />
              </button>
              <button
                type="button"
                className="aic-icon-btn aic-max-btn"
                onClick={() => setMaximized((v) => !v)}
                aria-label={maximized ? 'Restore chat size' : 'Maximize chat'}
                title={maximized ? 'Restore' : 'Maximize'}
              >
                {maximized ? <FaCompress /> : <FaExpand />}
              </button>
              <button
                type="button"
                className="aic-icon-btn"
                onClick={closeChat}
                aria-label="Close chat"
                title="Close and end conversation"
              >
                <FaTimes />
              </button>
            </div>
          </header>

          {!aiConfigured && (
            <div className="aic-unavailable-banner">
              <FaExclamationTriangle aria-hidden="true" /> The AI service is currently
              unavailable. Please try again later.
            </div>
          )}

          {/* History drawer (signed-in users) */}
          {showHistory && (
            <div className="aic-history" aria-label="Conversation history">
              <div className="aic-history-head">
                <span>History</span>
                <button type="button" className="aic-history-new" onClick={startNewChat}>
                  <FaPlus /> New chat
                </button>
              </div>
              {!user && (
                <p className="aic-history-note">
                  Sign in to save and reopen past conversations. Guests keep a single local chat.
                </p>
              )}
              {user && conversations.length === 0 && (
                <p className="aic-history-note">No saved conversations yet.</p>
              )}
              {user && conversations.map((conv) => (
                <div key={conv.id} className={`aic-history-item ${conv.id === activeId ? 'aic-history-item--active' : ''}`}>
                  {renamingId === conv.id ? (
                    <input
                      className="aic-history-rename"
                      value={renameValue}
                      autoFocus
                      maxLength={80}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') submitRename(conv.id);
                        if (e.key === 'Escape') setRenamingId(null);
                      }}
                      onBlur={() => submitRename(conv.id)}
                      aria-label="Conversation title"
                    />
                  ) : (
                    <button
                      type="button"
                      className="aic-history-title"
                      onClick={() => loadConversation(conv.id)}
                      title={conv.title}
                    >
                      {conv.title}
                    </button>
                  )}
                  <span className="aic-history-actions">
                    <button
                      type="button"
                      className="aic-mini-btn"
                      onClick={() => beginRename(conv)}
                      aria-label={`Rename ${conv.title}`}
                      title="Rename"
                    >
                      <FaPen />
                    </button>
                    <button
                      type="button"
                      className="aic-mini-btn aic-mini-btn--danger"
                      onClick={() => removeConversation(conv.id)}
                      aria-label={`Delete ${conv.title}`}
                      title="Delete"
                    >
                      <FaTrash />
                    </button>
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Conversation */}
          <div className="aic-messages" ref={messagesRef} aria-live="polite">
            {messages.map((m, i) => (
              <div key={`${m.role}-${i}`} className={`aic-bubble aic-bubble--${m.role}`}>
                <div className="aic-bubble-body">
                  <div className="aic-bubble-text">
                    {m.role === 'assistant' && m.content
                      ? <MarkdownRenderer text={m.content} />
                      : m.content}
                  </div>
                  {m.role === 'assistant' && m.content && !streaming && (
                    <div className="aic-bubble-actions">
                      <button
                        type="button"
                        className={`aic-icon-action ${copiedKey === `${i}` ? 'aic-icon-action--done' : ''}`}
                        onClick={() => copyResponse(m.content, `${i}`)}
                        aria-label={copiedKey === `${i}` ? 'Copied' : 'Copy response'}
                        title={copiedKey === `${i}` ? 'Copied!' : 'Copy'}
                      >
                        {copiedKey === `${i}` ? <FaCheck /> : <FaCopy />}
                      </button>
                      {i === lastAssistantIndex && hasAsked && (
                        <button
                          type="button"
                          className="aic-icon-action"
                          onClick={regenerate}
                          aria-label="Regenerate response"
                          title="Regenerate"
                        >
                          <FaRedo />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {waitingForFirstToken && (
              <div className="aic-bubble aic-bubble--assistant">
                <div className="aic-typing" aria-label="Assistant is typing">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}

            {!hasAsked && !streaming && (
              <div className="aic-suggestions" aria-label="Suggested questions">
                <p className="aic-suggestions-label">Suggested questions</p>
                <div className="aic-suggestion-chips">
                  {suggestions.map((q) => (
                    <button key={q} type="button" className="aic-chip" onClick={() => onSuggestion(q)}>
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="aic-error" role="alert">
              <FaExclamationTriangle aria-hidden="true" />
              <span>{error}</span>
              {input.trim() && (
                <button type="button" className="aic-error-retry" onClick={() => send(input)}>
                  Retry
                </button>
              )}
            </div>
          )}

          {/* Input — ChatGPT style: Enter sends, Shift+Enter newline */}
          <form className="aic-input-row" onSubmit={onSubmit}>
            <textarea
              ref={textareaRef}
              className="aic-input aic-textarea"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Message Career AI Assistant…"
              aria-label="Message the Career AI Assistant"
              rows={1}
              maxLength={2000}
            />
            {streaming ? (
              <button
                type="button"
                className="aic-send aic-send--stop"
                onClick={stopStreaming}
                aria-label="Stop generating"
                title="Stop generating"
              >
                <FaStop />
              </button>
            ) : (
              <button
                type="submit"
                className="aic-send"
                disabled={!input.trim()}
                aria-label="Send message"
                title="Send"
              >
                <FaPaperPlane />
              </button>
            )}
          </form>
          <p className="aic-footnote">
            AI can make mistakes — verify important information on your dashboard.
          </p>
        </section>
      )}

      {/* Launcher */}
      <button
        type="button"
        className={`aic-fab ${open ? 'aic-fab--open' : ''}`}
        onClick={open ? minimizeChat : openChat}
        aria-label={open ? 'Minimize chat assistant' : 'Open Career AI Assistant'}
        aria-expanded={open}
        title="Career AI Assistant"
      >
        <FaComments />
        {!open && <span className="aic-fab-pulse" aria-hidden="true" />}
      </button>
    </div>
  );
};

export default AIChatWidget;
