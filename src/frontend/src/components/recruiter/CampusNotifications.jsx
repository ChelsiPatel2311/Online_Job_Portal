import { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { toast } from 'react-toastify';

// ── Type config ───────────────────────────────────────────────────────────────
const TYPE_CONFIG = {
  announcement: { bg: '#e3f2fd', color: '#1565c0', label: 'Announcement' },
  interview:    { bg: '#f3e5f5', color: '#7b1fa2', label: 'Interview / Drive' },
  application:  { bg: '#fff3e0', color: '#e65100', label: 'Application Update' },
  urgent:       { bg: '#ffebee', color: '#c62828', label: 'Urgent' },
};

// ── Spinner ───────────────────────────────────────────────────────────────────
const Spinner = () => (
  <span style={{
    display: 'inline-block', width: '18px', height: '18px',
    border: '3px solid rgba(255,255,255,0.4)',
    borderTopColor: 'white', borderRadius: '50%',
    animation: 'spin 0.7s linear infinite', marginRight: '8px', verticalAlign: 'middle',
  }} />
);

const CampusNotifications = () => {
  const [tab,            setTab]            = useState('send');
  const [loading,        setLoading]        = useState(false);
  const [error,          setError]          = useState('');
  const [history,        setHistory]        = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', type: 'announcement' });

  const fetchHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);
      const res = await axiosInstance.get('/recruiter/campus-notifications/mine');
      setHistory(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load sent history');
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'history') fetchHistory();
  }, [tab, fetchHistory]);

  const handleChange = (e) => {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim())   { setError('Title is required'); return; }
    if (!form.message.trim()) { setError('Message is required'); return; }

    try {
      setLoading(true);
      const res = await axiosInstance.post('/recruiter/campus-notifications', form);
      const sentTo = res.data.data?.sentTo || 1;

      toast.success(
        `Notification sent to ${sentTo} coordinator${sentTo > 1 ? 's' : ''}! Email delivered.`,
        { autoClose: 4000 }
      );

      setForm({ title: '', message: '', type: 'announcement' });
      // Switch to history after short delay
      setTimeout(() => { setTab('history'); }, 1500);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to send notification';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const inp = {
    width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px',
    padding: '10px 14px', fontSize: '14px', outline: 'none',
    fontFamily: 'inherit', boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  };
  const lbl = { display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '13px', color: '#333' };

  return (
    <>
      {/* Spinner keyframe */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* ── Tabs ── */}
      <div style={{ display: 'flex', gap: '0', marginBottom: '28px', borderBottom: '2px solid #e8eaf0' }}>
        {[
          { id: 'send',    label: 'Send Notification' },
          { id: 'history', label: 'Sent History' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: '11px 24px', border: 'none', cursor: 'pointer',
            fontWeight: '700', fontSize: '14px', background: 'none',
            borderBottom: tab === t.id ? '3px solid #667eea' : '3px solid transparent',
            color: tab === t.id ? '#667eea' : '#888',
            marginBottom: '-2px', transition: 'all 0.2s',
          }}>
            {t.label}
            {t.id === 'history' && history.length > 0 && (
              <span style={{ marginLeft: '8px', background: '#f0f0ff', color: '#667eea', borderRadius: '10px', padding: '1px 8px', fontSize: '11px', fontWeight: '700' }}>
                {history.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Send Tab ── */}
      {tab === 'send' && (
        <form onSubmit={handleSubmit} noValidate>

          {/* Info banner */}
          <div style={{ background: '#e8f4fd', border: '1px solid #90caf9', borderRadius: '10px', padding: '14px 18px', marginBottom: '24px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <div style={{ fontSize: '20px', lineHeight: 1 }}>ℹ</div>
            <div style={{ fontSize: '13px', color: '#1565c0', lineHeight: '1.6' }}>
              <strong>Campus Notification:</strong> This message will be sent to all active Campus Coordinators.
              They will see it instantly in their dashboard and receive an email notification.
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{ background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>⚠</span> {error}
            </div>
          )}

          {/* Type */}
          <div style={{ marginBottom: '16px' }}>
            <label style={lbl}>Notification Type</label>
            <select
              name="type" value={form.type} onChange={handleChange}
              style={{ ...inp, cursor: 'pointer' }}
              onFocus={e => e.target.style.borderColor = '#667eea'}
              onBlur={e => e.target.style.borderColor = '#e1e4e8'}
            >
              {Object.entries(TYPE_CONFIG).map(([val, cfg]) => (
                <option key={val} value={val}>{cfg.label}</option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div style={{ marginBottom: '16px' }}>
            <label style={lbl}>
              Notification Title <span style={{ color: '#e65100' }}>*</span>
            </label>
            <input
              type="text" name="title" value={form.title}
              onChange={handleChange}
              placeholder="e.g., Campus Drive Schedule Update, Urgent: Interview Rescheduled"
              style={{ ...inp, borderColor: error && !form.title.trim() ? '#ff4444' : '#e1e4e8' }}
              onFocus={e => e.target.style.borderColor = '#667eea'}
              onBlur={e => e.target.style.borderColor = '#e1e4e8'}
            />
          </div>

          {/* Message */}
          <div style={{ marginBottom: '20px' }}>
            <label style={lbl}>
              Message <span style={{ color: '#e65100' }}>*</span>
            </label>
            <textarea
              name="message" value={form.message}
              onChange={handleChange} rows="6"
              placeholder="Write your message to the Campus Coordinator here..."
              style={{ ...inp, resize: 'vertical', borderColor: error && !form.message.trim() ? '#ff4444' : '#e1e4e8' }}
              onFocus={e => e.target.style.borderColor = '#667eea'}
              onBlur={e => e.target.style.borderColor = '#e1e4e8'}
            />
            <div style={{ textAlign: 'right', fontSize: '11px', color: '#bbb', marginTop: '4px' }}>
              {form.message.length} characters
            </div>
          </div>

          {/* Live Preview */}
          {(form.title.trim() || form.message.trim()) && (
            <div style={{ background: '#f8f9ff', border: '1px solid #e8eaf0', borderRadius: '10px', padding: '16px 18px', marginBottom: '24px' }}>
              <div style={{ fontSize: '11px', color: '#999', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>
                Preview — how coordinator will see it
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                {form.title && (
                  <span style={{ fontWeight: '800', color: '#1a1a2e', fontSize: '15px' }}>{form.title}</span>
                )}
                {form.type && TYPE_CONFIG[form.type] && (
                  <span style={{ background: TYPE_CONFIG[form.type].bg, color: TYPE_CONFIG[form.type].color, padding: '2px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '700', textTransform: 'capitalize' }}>
                    {form.type}
                  </span>
                )}
              </div>
              {form.message && (
                <div style={{ color: '#444', fontSize: '13px', lineHeight: '1.7', whiteSpace: 'pre-line' }}>
                  {form.message}
                </div>
              )}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit" disabled={loading}
            style={{
              width: '100%', padding: '14px',
              background: loading ? '#a5b4fc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white', border: 'none', borderRadius: '10px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: '800', fontSize: '16px',
              boxShadow: loading ? 'none' : '0 4px 16px rgba(102,126,234,0.35)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s',
            }}
          >
            {loading && <Spinner />}
            {loading ? 'Sending...' : 'Send to Campus Coordinator'}
          </button>
          <p style={{ textAlign: 'center', color: '#aaa', fontSize: '12px', marginTop: '10px' }}>
            Coordinator receives this in their dashboard + email instantly.
          </p>
        </form>
      )}

      {/* ── History Tab ── */}
      {tab === 'history' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <span style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '15px' }}>
              Sent Notifications
              {history.length > 0 && (
                <span style={{ marginLeft: '8px', background: '#f0f0ff', color: '#667eea', borderRadius: '10px', padding: '2px 10px', fontSize: '12px', fontWeight: '700' }}>
                  {history.length}
                </span>
              )}
            </span>
            <button
              onClick={fetchHistory}
              style={{ background: 'none', border: '1px solid #e1e4e8', color: '#667eea', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
            >
              Refresh
            </button>
          </div>

          {historyLoading ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#999' }}>
              <div style={{ width: '36px', height: '36px', border: '4px solid #e8eaf0', borderTopColor: '#667eea', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
              <p>Loading sent notifications...</p>
            </div>
          ) : history.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#999', background: '#f8f9ff', borderRadius: '12px', border: '1px dashed #e1e4e8' }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>📭</div>
              <p style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>No notifications sent yet.</p>
              <p style={{ fontSize: '13px', marginBottom: '20px' }}>Send your first campus notification to the coordinator.</p>
              <button
                onClick={() => setTab('send')}
                style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', padding: '10px 28px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' }}
              >
                Send Notification
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {history.map((notif, i) => {
                const tc = TYPE_CONFIG[notif.type] || TYPE_CONFIG.announcement;
                return (
                  <div key={notif._id || i} style={{
                    background: 'white', border: '1px solid #e8eaf0',
                    borderRadius: '12px', padding: '18px 20px',
                    borderLeft: '4px solid #667eea',
                  }}>
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: '800', color: '#1a1a2e', fontSize: '15px' }}>{notif.title}</span>
                          <span style={{ background: tc.bg, color: tc.color, padding: '2px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '700', textTransform: 'capitalize' }}>
                            {notif.type}
                          </span>
                        </div>
                        <div style={{ color: '#555', fontSize: '13px', lineHeight: '1.6', marginBottom: '8px', whiteSpace: 'pre-line' }}>
                          {notif.message}
                        </div>
                        <div style={{ fontSize: '11px', color: '#aaa' }}>
                          Sent: {new Date(notif.createdAt).toLocaleString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric',
                            hour: '2-digit', minute: '2-digit',
                          })}
                        </div>
                      </div>
                    </div>
                    {/* Delivery status */}
                    <div style={{ background: '#e8f5e9', padding: '8px 14px', borderRadius: '8px', fontSize: '12px', color: '#1b5e20', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>✓</span> Delivered to Campus Coordinator — Email sent
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default CampusNotifications;
