import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import axiosInstance from '../../utils/axiosInstance';
import { useAuth } from '../../hooks/useAuth';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL ||
  (process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api').replace('/api', '');

const fmtTime = (d) => {
  if (!d) return '';
  const date = new Date(d);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const days = Math.round((startOfToday - startOfDate) / 86400000);

  if (days === 0) return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  if (days === 1) return 'Yesterday';
  if (days < 7) return date.toLocaleDateString('en-IN', { weekday: 'short' });
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const fmtMsgTime = (d) =>
  d ? new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : '';

const fmtDay = (d) => {
  const date = new Date(d);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const days = Math.round((startOfToday - startOfDate) / 86400000);

  if (days === 0) return 'TODAY';
  if (days === 1) return 'YESTERDAY';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase();
};

const IconSearch = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
    <path d="M15.009 13.805h-.636l-.22-.219a5.184 5.184 0 0 0 1.256-3.386 5.207 5.207 0 1 0-5.207 5.208 5.183 5.183 0 0 0 3.385-1.255l.221.22v.635l4.004 3.999 1.194-1.195-3.997-4.007zm-4.808 0a3.605 3.605 0 1 1 0-7.21 3.605 3.605 0 0 1 0 7.21z" />
  </svg>
);

const IconNewChat = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
    <path d="M19.005 3.175H4.674C3.642 3.175 3 3.789 3 4.821V21.02l3.544-3.514h12.461c1.033 0 2.064-1.06 2.064-2.093V4.821c-.001-1.032-1.032-1.646-2.064-1.646zm-4.989 9.869H7.041V11.1h6.975v1.944zm3-4H7.041V7.1h9.975v1.944z" />
  </svg>
);

const IconBack = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
    <path d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8z" />
  </svg>
);

const IconSend = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
    <path d="M1.101 21.757L23.8 12.028 1.101 2.3l.011 7.912 13.623 1.816-13.623 1.817-.011 7.912z" />
  </svg>
);

/* ═══════════════════════════════════════════════════════════════════════════ */
const ChatWindow = () => {
  const { user } = useAuth();
  const socketRef = useRef(null);

  /* ── State ── */
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msgLoading, setMsgLoading] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [newChatList, setNewChatList] = useState([]);
  const [showNewChat, setShowNewChat] = useState(false);
  const [loadingNewChat, setLoadingNewChat] = useState(false);
  const [error, setError] = useState('');
  const [chatNotif, setChatNotif] = useState(null);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const currentUserId = user?.id || user?._id || user?.userId;
  const isRecruiter = user?.role === 'recruiter';

  /* ── Socket.IO connection ── */
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      if (activeConv) socket.emit('chat:join', { convId: activeConv._id });
    });

    socket.on('chat:message', (msg) => {
      setMessages((prev) => {
        if (prev.find((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
      setConversations((prev) =>
        prev.map((c) =>
          c._id === msg.conversationId || c._id === msg.conversationId?._id
            ? { ...c, lastMessage: msg.content, lastMessageAt: msg.createdAt }
            : c
        )
      );
    });

    socket.on('chat:typing', ({ userId: tid, name, isTyping }) => {
      if (tid !== currentUserId) setTypingUser(isTyping ? name : null);
    });

    socket.on('chat:read', () => {
      setMessages((prev) => prev.map((m) => ({ ...m, isRead: true })));
    });

    socket.on('user:online', ({ userId: uid, online }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        online ? next.add(uid) : next.delete(uid);
        return next;
      });
    });

    socket.on('chat:notification', ({ convId, from, preview }) => {
      setChatNotif({ convId, from, preview });
      setTimeout(() => setChatNotif(null), 5000);
    });

    return () => { socket.disconnect(); };
  }, []); // eslint-disable-line

  /* ── Join room when active conversation changes ── */
  useEffect(() => {
    if (!activeConv || !socketRef.current) return;
    socketRef.current.emit('chat:join', { convId: activeConv._id });
    return () => {
      socketRef.current?.emit('chat:leave', { convId: activeConv._id });
    };
  }, [activeConv]);

  /* ── Load conversations on mount ── */
  useEffect(() => { fetchConversations(); }, []); // eslint-disable-line

  /* ── Auto scroll to bottom on new message ── */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  /* ── Fetch conversations ── */
  const fetchConversations = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/chat/conversations');
      setConversations(res.data.data || []);
    } catch { setError('Failed to load conversations'); }
    finally { setLoading(false); }
  };

  /* ── Open a conversation ── */
  const openConversation = async (conv) => {
    setActiveConv(conv);
    setMessages([]);
    setTypingUser(null);
    setError('');
    try {
      setMsgLoading(true);
      const res = await axiosInstance.get(`/chat/conversations/${conv._id}/messages`);
      setMessages(res.data.data?.messages || []);
      setConversations((prev) =>
        prev.map((c) => (c._id === conv._id ? { ...c, unread: 0 } : c))
      );
    } catch { setError('Failed to load messages'); }
    finally { setMsgLoading(false); }
  };

  /* ── Start new conversation ── */
  const fetchNewChatList = async () => {
    try {
      setLoadingNewChat(true);
      setShowNewChat(true);
      setError('');
      const endpoint = isRecruiter ? '/chat/users/candidates' : '/chat/users/recruiters';
      const res = await axiosInstance.get(endpoint);
      setNewChatList(res.data.data || []);
    } catch { setError('Failed to load contacts'); }
    finally { setLoadingNewChat(false); }
  };

  const startConversation = async (participantId) => {
    try {
      setError('');
      const res = await axiosInstance.post('/chat/conversations', { participantId });
      const conv = res.data.data;
      await fetchConversations();
      const contact = newChatList.find((u) => u._id === participantId);
      setShowNewChat(false);
      const other = Array.isArray(conv.participants)
        ? conv.participants.find((p) => (p._id || p) !== currentUserId)
        : contact;
      setActiveConv({ ...conv, participant: other || contact });
      setMessages([]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start conversation');
    }
  };

  /* ── Send message ── */
  const handleSend = useCallback(() => {
    if (!input.trim() || !activeConv || sending) return;
    const content = input.trim();
    setInput('');
    setSending(true);

    if (socketRef.current?.connected) {
      socketRef.current.emit('chat:message', { convId: activeConv._id, content });
    } else {
      axiosInstance
        .post(`/chat/conversations/${activeConv._id}/messages`, { content })
        .then((res) => setMessages((prev) => [...prev, res.data.data]))
        .catch(() => setError('Failed to send message'));
    }

    socketRef.current?.emit('chat:typing', { convId: activeConv._id, isTyping: false });
    clearTimeout(typingTimeoutRef.current);

    setTimeout(() => setSending(false), 300);
  }, [input, activeConv, sending]);

  /* ── Typing indicator ── */
  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (!activeConv || !socketRef.current) return;
    socketRef.current.emit('chat:typing', { convId: activeConv._id, isTyping: true });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit('chat:typing', { convId: activeConv._id, isTyping: false });
    }, 1500);
  };

  /* ── Enter key to send ── */
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  /* ── Filter conversations ── */
  const filteredConvs = conversations.filter((c) => {
    if (!searchQuery) return true;
    const name = c.participant?.fullName || '';
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const isContactOnline = (id) => !!id && onlineUsers.has(id);
  const participantMeta = (p) =>
    [p?.companyName, p?.role].filter(Boolean).join(' · ');

  /* ══════════════════════════════════════════════════════════════════════ */
  return (
    <>
      <style>{STYLES}</style>

      <div className={`wa-root${activeConv ? ' thread-open' : ''}`}>

        {/* ── Incoming message toast ── */}
        {chatNotif && (
          <div
            className="wa-toast"
            onClick={() => {
              const conv = conversations.find((c) => c._id === chatNotif.convId);
              setChatNotif(null);
              if (conv) openConversation(conv);
            }}
          >
            <div className="wa-toast-from">{chatNotif.from}</div>
            <div className="wa-toast-preview">{chatNotif.preview}</div>
          </div>
        )}

        {/* ════════════════ LEFT PANEL ════════════════ */}
        <div className="wa-side">

          {showNewChat ? (
            <>
              <div className="wa-panel-head">
                <button className="wa-icon-btn" onClick={() => setShowNewChat(false)} title="Back">
                  <IconBack />
                </button>
                <span>{isRecruiter ? 'Candidates who applied' : 'Recruiters you applied to'}</span>
              </div>

              <div className="wa-list">
                {loadingNewChat ? (
                  <div className="wa-note">Loading contacts…</div>
                ) : newChatList.length === 0 ? (
                  <div className="wa-note">
                    {isRecruiter
                      ? 'Candidates who apply to your jobs will appear here.'
                      : 'Apply to a job to start chatting with that company’s recruiter.'}
                  </div>
                ) : (
                  newChatList.map((u) => (
                    <button key={u._id} className="wa-row" onClick={() => startConversation(u._id)}>
                      <div style={{ position: 'relative' }}>
                        <div className="wa-avatar" style={avatarStyle(u.fullName, 49)}>
                          {(u.fullName || 'U')[0].toUpperCase()}
                        </div>
                        {isContactOnline(u._id) && <span className="wa-online" />}
                      </div>
                      <div className="wa-row-main">
                        <div className="wa-name">{u.fullName}</div>
                        <div className="wa-sub">
                          {u.companyName || (u.role === 'recruiter' ? 'Recruiter' : 'Candidate')}
                          {u.appliedJobs?.length ? ` · ${u.appliedJobs[0]}` : ''}
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </>
          ) : (
            <>
              <div className="wa-side-head">
                <div className="wa-avatar" style={avatarStyle(user?.fullName, 40)}>
                  {(user?.fullName || 'U')[0].toUpperCase()}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <button className="wa-icon-btn" onClick={fetchNewChatList} title="New chat">
                    <IconNewChat />
                  </button>
                </div>
              </div>

              {error && <div className="wa-error">{error}</div>}

              <div className="wa-search-wrap">
                <div className="wa-search">
                  <span style={{ color: '#54656f', display: 'flex' }}><IconSearch /></span>
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search or start a new chat"
                  />
                </div>
              </div>

              <div className="wa-list">
                {loading ? (
                  <div className="wa-note">Loading conversations…</div>
                ) : filteredConvs.length === 0 ? (
                  <div className="wa-note">
                    No conversations yet.
                    <br />
                    Tap the new chat icon to message a {isRecruiter ? 'candidate' : 'recruiter'}.
                  </div>
                ) : (
                  filteredConvs.map((conv) => {
                    const isActive = activeConv?._id === conv._id;
                    return (
                      <button
                        key={conv._id}
                        className={`wa-row${isActive ? ' active' : ''}`}
                        onClick={() => openConversation(conv)}
                      >
                        <div style={{ position: 'relative' }}>
                          <div className="wa-avatar" style={avatarStyle(conv.participant?.fullName, 49)}>
                            {(conv.participant?.fullName || '?')[0].toUpperCase()}
                          </div>
                          {isContactOnline(conv.participant?._id) && <span className="wa-online" />}
                        </div>
                        <div className="wa-row-main">
                          <div className="wa-row-top">
                            <span className="wa-name">{conv.participant?.fullName || 'Unknown'}</span>
                            <span className={`wa-time${conv.unread > 0 ? ' unread' : ''}`}>
                              {fmtTime(conv.lastMessageAt)}
                            </span>
                          </div>
                          <div className="wa-row-bot">
                            <span className="wa-preview">{conv.lastMessage || 'Say hello'}</span>
                            {conv.unread > 0 && <span className="wa-badge">{conv.unread}</span>}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>

        {/* ════════════════ RIGHT PANEL ════════════════ */}
        {!activeConv ? (
          <div className="wa-empty">
            <svg viewBox="0 0 303 172" width="260" height="147" fill="none" aria-hidden="true">
              <path d="M229 6.5c0-3-2.5-5.5-5.5-5.5h-145C75.5 1 73 3.5 73 6.5v96c0 3 2.5 5.5 5.5 5.5h100l31 27v-27h14c3 0 5.5-2.5 5.5-5.5v-96z" fill="#dfe5e7" />
              <path d="M92 40h118M92 62h118M92 84h70" stroke="#8696a0" strokeWidth="7" strokeLinecap="round" />
            </svg>
            <h2 className="wa-empty-title">Job Portal Chat</h2>
            <p className="wa-empty-text">
              {isRecruiter
                ? 'Message candidates who applied to your jobs.'
                : 'Message recruiters of the companies you applied to.'}
            </p>
            <p className="wa-empty-note">
              Chats are only available between you and recruiters linked through your applications.
            </p>
          </div>
        ) : (
          <div className="wa-thread">

            {/* ── Thread header ── */}
            <div className="wa-thread-head">
              <button
                className="wa-icon-btn wa-back-mobile"
                onClick={() => setActiveConv(null)}
                title="Back to conversations"
              >
                <IconBack />
              </button>
              <div style={{ position: 'relative' }}>
                <div className="wa-avatar" style={avatarStyle(activeConv.participant?.fullName, 40)}>
                  {(activeConv.participant?.fullName || '?')[0].toUpperCase()}
                </div>
                {isContactOnline(activeConv.participant?._id) && <span className="wa-online" />}
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="wa-thread-name">{activeConv.participant?.fullName || 'User'}</div>
                <div className={`wa-sub${typingUser ? ' wa-typing' : ''}`}>
                  {typingUser
                    ? 'typing…'
                    : isContactOnline(activeConv.participant?._id)
                      ? 'online'
                      : participantMeta(activeConv.participant) || 'offline'}
                </div>
              </div>
            </div>

            {error && <div className="wa-error">{error}</div>}

            {/* ── Messages ── */}
            <div className="wa-msgs">
              {msgLoading ? (
                <div className="wa-note">Loading messages…</div>
              ) : messages.length === 0 ? (
                <div className="wa-note">
                  No messages yet. Say hello to {activeConv.participant?.fullName}.
                </div>
              ) : (
                messages.map((msg, i) => {
                  const senderId = msg.senderId?._id || msg.senderId;
                  const isMine = senderId === currentUserId;
                  const prev = messages[i - 1];
                  const showDate = !prev ||
                    new Date(prev.createdAt).toDateString() !== new Date(msg.createdAt).toDateString();
                  const isTail = showDate ||
                    (prev.senderId?._id || prev.senderId) !== senderId;

                  return (
                    <React.Fragment key={msg._id || i}>
                      {showDate && <div className="wa-day">{fmtDay(msg.createdAt)}</div>}
                      <div className={`wa-msg ${isMine ? 'out' : 'in'}${isTail ? ' tail' : ''}`}>
                        {msg.content}
                        <span className="wa-meta">
                          {fmtMsgTime(msg.createdAt)}
                          {isMine && (
                            <span className={`wa-tick${msg.isRead ? ' read' : ''}`} title={msg.isRead ? 'Read' : 'Sent'}>
                              {msg.isRead ? '✓✓' : '✓'}
                            </span>
                          )}
                        </span>
                      </div>
                    </React.Fragment>
                  );
                })
              )}

              {typingUser && (
                <div className="wa-msg in tail" style={{ alignSelf: 'flex-start' }}>
                  <span className="wa-dots">
                    <span style={{ animationDelay: '0s' }} />
                    <span style={{ animationDelay: '0.2s' }} />
                    <span style={{ animationDelay: '0.4s' }} />
                  </span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* ── Input bar ── */}
            <div className="wa-input-bar">
              <textarea
                className="wa-input"
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Type a message"
                rows={1}
              />
              <button
                className="wa-send"
                onClick={handleSend}
                disabled={!input.trim() || sending}
                title="Send"
              >
                <IconSend />
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

/* ── Helpers ── */
const avatarStyle = (name, size = 40) => ({
  width: `${size}px`,
  height: `${size}px`,
  fontSize: `${Math.round(size * 0.38)}px`,
  background: `hsl(${((name || 'U').charCodeAt(0) * 137) % 360}, 18%, 62%)`,
});

const STYLES = `
.wa-root{display:flex;height:calc(100vh - 180px);min-height:520px;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 2px 12px rgba(11,20,26,.14);color:#111b21;font-family:'Segoe UI',Helvetica Neue,Helvetica,Arial,sans-serif}
.wa-side{width:32%;min-width:300px;max-width:420px;display:flex;flex-direction:column;border-right:1px solid #e9edef;background:#fff}
.wa-side-head{display:flex;align-items:center;justify-content:space-between;padding:10px 16px;background:#f0f2f5;height:60px;flex-shrink:0}
.wa-panel-head{display:flex;align-items:center;gap:20px;padding:0 12px;height:60px;background:#f0f2f5;flex-shrink:0;font-size:16px;font-weight:600;border-bottom:1px solid #e9edef}
.wa-avatar{border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:600;flex-shrink:0;background:#8696a0;user-select:none;text-transform:uppercase}
.wa-online{position:absolute;bottom:1px;right:1px;width:11px;height:11px;background:#25d366;border:2px solid #fff;border-radius:50%}
.wa-icon-btn{width:40px;height:40px;border:none;background:transparent;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#54656f;flex-shrink:0}
.wa-icon-btn:hover{background:#e9edef}
.wa-search-wrap{padding:7px 12px;background:#fff;border-bottom:1px solid #e9edef;flex-shrink:0}
.wa-search{display:flex;align-items:center;gap:14px;background:#f0f2f5;border-radius:8px;padding:0 12px;height:35px}
.wa-search input{flex:1;border:none;outline:none;background:transparent;font-size:14px;color:#111b21;min-width:0}
.wa-search input::placeholder{color:#667781}
.wa-list{flex:1;overflow-y:auto}
.wa-row{width:100%;display:flex;gap:13px;padding:10px 15px;border:none;background:transparent;cursor:pointer;text-align:left;align-items:center;font-family:inherit;border-bottom:1px solid #f2f4f5}
.wa-row:hover{background:#f5f6f6}
.wa-row.active{background:#f0f2f5}
.wa-row-main{flex:1;min-width:0}
.wa-row-top{display:flex;justify-content:space-between;align-items:center;gap:8px}
.wa-name{font-size:16px;color:#111b21;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:400}
.wa-sub{font-size:13px;color:#667781;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;text-transform:capitalize}
.wa-time{font-size:12px;color:#667781;flex-shrink:0}
.wa-time.unread{color:#25d366;font-weight:600}
.wa-row-bot{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:2px}
.wa-preview{font-size:13.5px;color:#667781;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
.wa-badge{background:#25d366;color:#fff;border-radius:11px;min-width:20px;height:20px;padding:0 6px;font-size:12px;font-weight:600;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.wa-note{padding:36px 24px;text-align:center;color:#667781;font-size:14px;line-height:1.6}
.wa-error{background:#ffe5e5;color:#a1260d;font-size:13px;padding:9px 16px;border-bottom:1px solid #f5c2c0;flex-shrink:0}
.wa-thread{flex:1;display:flex;flex-direction:column;min-width:0;background:#efeae2}
.wa-thread-head{display:flex;align-items:center;gap:14px;padding:10px 16px;background:#f0f2f5;height:60px;flex-shrink:0;z-index:2}
.wa-thread-name{font-size:16px;font-weight:600;color:#111b21;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wa-typing{color:#00a884}
.wa-back-mobile{display:none}
.wa-msgs{flex:1;overflow-y:auto;padding:20px 7% 12px;display:flex;flex-direction:column;background-color:#efeae2;background-image:radial-gradient(circle at 1px 1px,rgba(11,20,26,.05) 1px,transparent 0);background-size:22px 22px}
.wa-day{align-self:center;background:#fff;color:#54656f;font-size:12.5px;padding:5px 12px;border-radius:8px;box-shadow:0 1px .5px rgba(11,20,26,.13);margin:12px 0 8px;font-weight:500}
.wa-msg{position:relative;max-width:65%;padding:6px 9px 8px;border-radius:8px;box-shadow:0 1px .5px rgba(11,20,26,.13);font-size:14.2px;line-height:19px;word-break:break-word;color:#111b21;margin-bottom:3px}
.wa-msg.in{background:#fff;align-self:flex-start}
.wa-msg.out{background:#d9fdd3;align-self:flex-end}
.wa-msg.in.tail{border-top-left-radius:0}
.wa-msg.out.tail{border-top-right-radius:0}
.wa-msg.in.tail::before{content:'';position:absolute;top:0;left:-8px;width:8px;height:13px;background:#fff;clip-path:polygon(100% 0,100% 100%,0 0)}
.wa-msg.out.tail::after{content:'';position:absolute;top:0;right:-8px;width:8px;height:13px;background:#d9fdd3;clip-path:polygon(0 0,100% 0,0 100%)}
.wa-meta{float:right;display:flex;align-items:center;gap:3px;margin:8px 0 -4px 10px;font-size:11px;color:rgba(11,20,26,.5);white-space:nowrap}
.wa-tick{font-size:13px;color:#667781;line-height:1}
.wa-tick.read{color:#53bdeb}
.wa-dots{display:inline-flex;gap:4px;padding:6px 2px}
.wa-dots span{width:6px;height:6px;background:#8696a0;border-radius:50%;display:inline-block;animation:wa-bounce 1s infinite}
.wa-input-bar{display:flex;align-items:center;gap:10px;padding:8px 16px;background:#f0f2f5;flex-shrink:0}
.wa-input{flex:1;background:#fff;border:none;outline:none;border-radius:8px;padding:10px 14px;font-size:15px;font-family:inherit;resize:none;max-height:120px;line-height:20px;color:#111b21;min-width:0}
.wa-input::placeholder{color:#667781}
.wa-send{width:42px;height:42px;border-radius:50%;border:none;background:#00a884;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.wa-send:disabled{background:#e9edef;color:#8696a0;cursor:default}
.wa-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#f0f2f5;text-align:center;padding:40px 30px;border-bottom:6px solid #00a884}
.wa-empty-title{font-size:30px;font-weight:300;color:#41525d;margin:26px 0 14px}
.wa-empty-text{font-size:14px;color:#667781;line-height:1.7;max-width:460px;margin:0 0 10px}
.wa-empty-note{font-size:13px;color:#8696a0;max-width:420px;line-height:1.6;margin:0}
.wa-toast{position:fixed;top:20px;right:20px;z-index:9999;background:#fff;border-left:4px solid #25d366;border-radius:8px;padding:12px 16px;box-shadow:0 4px 16px rgba(11,20,26,.22);max-width:320px;cursor:pointer}
.wa-toast-from{font-weight:600;font-size:14px;color:#111b21}
.wa-toast-preview{font-size:13px;color:#667781;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px}
@keyframes wa-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@media (max-width:820px){
  .wa-side{width:100%;max-width:none;min-width:0;border-right:none}
  .wa-root.thread-open .wa-side{display:none}
  .wa-root:not(.thread-open) .wa-empty{display:none}
  .wa-back-mobile{display:flex}
  .wa-msgs{padding:16px 5% 10px}
  .wa-msg{max-width:85%}
}
`;

export default ChatWindow;
