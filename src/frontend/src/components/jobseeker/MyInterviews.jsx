import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import {
  fmtInterviewDate, fmtInterviewTime, fmtDuration, interviewStart,
  countdownParts, pad2, googleCalendarUrl, downloadIcs, STATUS_META,
} from '../../utils/interviewFormat';

const grad = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';

const StatusBadge = ({ status }) => {
  const s = STATUS_META[status] || { label: status, bg: '#f5f5f5', color: '#333' };
  return (
    <span style={{ ...s, padding: '3px 12px', borderRadius: '10px', fontSize: '12px', fontWeight: '700', textTransform: 'capitalize' }}>
      {s.label}
    </span>
  );
};

// Live ticking clock shared by all cards (re-renders once per second).
const useNow = () => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
};

const Countdown = ({ start }) => {
  const now = useNow();
  const c = countdownParts(start, now);
  if (!c) return null;

  if (c.started) {
    return (
      <div style={{ background: 'linear-gradient(135deg,#28a745,#20c997)', color: '#fff', borderRadius: '10px', padding: '12px 16px', textAlign: 'center' }}>
        <div style={{ fontSize: '15px', fontWeight: '800' }}>🟢 Interview is Starting</div>
        <div style={{ fontSize: '12px', opacity: 0.9, marginTop: '2px' }}>You can join now.</div>
      </div>
    );
  }

  const boxes = [['Days', c.days], ['Hours', c.hours], ['Minutes', c.minutes], ['Seconds', c.seconds]];
  return (
    <div style={{ background: '#f0f0ff', borderRadius: '10px', padding: '12px 16px', textAlign: 'center' }}>
      <div style={{ fontSize: '12px', color: '#667eea', fontWeight: '700', marginBottom: '8px' }}>Interview Starts In</div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
        {boxes.map(([lbl, val]) => (
          <div key={lbl}>
            <div style={{ background: '#fff', borderRadius: '8px', padding: '6px 10px', minWidth: '46px', fontSize: '20px', fontWeight: '800', color: '#1a1a2e', boxShadow: '0 2px 6px rgba(0,0,0,0.06)' }}>
              {pad2(val)}
            </div>
            <div style={{ fontSize: '10px', color: '#888', marginTop: '4px', textTransform: 'uppercase', fontWeight: '600' }}>{lbl}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Detail = ({ label, children }) => (
  <div>
    <div style={{ fontSize: '11px', color: '#999', fontWeight: '600', textTransform: 'uppercase', marginBottom: '4px' }}>{label}</div>
    <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px', wordBreak: 'break-word' }}>{children}</div>
  </div>
);

const InterviewCard = ({ iv }) => {
  const [expanded, setExpanded] = useState(false);
  const isOnline = iv.mode === 'online';
  const start = interviewStart(iv.interviewDate, iv.interviewTime);
  const isActive = ['scheduled', 'rescheduled'].includes(iv.status);
  const now = useNow();
  const started = start ? start.getTime() <= now : false;
  const canJoin = isActive && isOnline && started && iv.meetingLink;
  const calUrl = googleCalendarUrl(iv);

  return (
    <div style={{ border: `2px solid ${isActive ? '#667eea' : '#e8eaf0'}`, borderRadius: '12px', marginBottom: '16px', overflow: 'hidden', background: '#fff' }}>
      <div style={{ background: isActive ? grad : '#f5f5f5', padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: '700', fontSize: '14px', color: isActive ? '#fff' : '#333' }}>
          {iv.jobTitle || 'Interview'}{iv.companyName ? ` — ${iv.companyName}` : ''}
        </span>
        <StatusBadge status={iv.status} />
      </div>

      <div style={{ padding: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: isActive ? '18px' : 0 }}>
          <Detail label="Date">{fmtInterviewDate(iv.interviewDate)}</Detail>
          <Detail label="Time">{fmtInterviewTime(iv.interviewTime)}{iv.duration ? ` · ${fmtDuration(iv.duration)}` : ''}</Detail>
          <Detail label="Mode">{isOnline ? '🌐 Online' : '🏢 Offline'}</Detail>
          {isOnline ? (
            <Detail label="Platform">{iv.meetingPlatform || 'Google Meet'}</Detail>
          ) : (
            <Detail label="Location">{[iv.companyName, iv.location].filter(Boolean).join(', ') || iv.location || '—'}</Detail>
          )}
        </div>

        {/* Proof that the schedule also went out by email */}
        {iv.emailSent && (
          <div style={{ marginTop: '16px', background: '#e8f5e9', color: '#1b5e20', borderRadius: '8px', padding: '9px 14px', fontSize: '12px', fontWeight: '600' }}>
            📧 Invitation email sent to your registered email address
          </div>
        )}

        {isActive && <Countdown start={start} />}

        {/* Join button — only enabled at/after scheduled time (never opens early) */}
        {isActive && isOnline && (
          <div style={{ marginTop: '16px' }}>
            {canJoin ? (
              <a href={iv.meetingLink} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', background: 'linear-gradient(135deg,#1a73e8,#0b57d0)', color: '#fff', padding: '12px 28px', borderRadius: '8px', fontWeight: '700', fontSize: '14px', textDecoration: 'none' }}>
                🎥 Join {iv.meetingPlatform || 'Google Meet'}
              </a>
            ) : (
              <button disabled style={{ background: '#e1e4e8', color: '#999', padding: '12px 28px', borderRadius: '8px', fontWeight: '700', fontSize: '14px', border: 'none', cursor: 'not-allowed' }}>
                Join unlocks at {fmtInterviewTime(iv.interviewTime)}
              </button>
            )}
          </div>
        )}

        {/* Offline contact info */}
        {isActive && !isOnline && (iv.room || iv.contactPerson || iv.contactNumber) && (
          <div style={{ marginTop: '16px', background: '#fff3e0', borderRadius: '8px', padding: '12px 16px', fontSize: '13px', color: '#5d4037', lineHeight: 1.7 }}>
            {iv.room && <div>🚪 Room / Floor: <strong>{iv.room}</strong></div>}
            {iv.contactPerson && <div>👤 Contact Person: <strong>{iv.contactPerson}</strong></div>}
            {iv.contactNumber && <div>📞 Contact Number: <strong>{iv.contactNumber}</strong></div>}
          </div>
        )}

        {/* Add to calendar */}
        {isActive && (
          <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {calUrl && <a href={calUrl} target="_blank" rel="noopener noreferrer" style={{ background: '#f0f0ff', color: '#667eea', padding: '9px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', textDecoration: 'none' }}>📅 Add to Google Calendar</a>}
            <button onClick={() => downloadIcs(iv, `${(iv.jobTitle || 'interview').replace(/\s+/g, '-').toLowerCase()}.ics`)} style={{ background: '#f5f5f5', color: '#333', border: 'none', padding: '9px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>⬇ Download .ics</button>
            <button onClick={() => setExpanded(!expanded)} style={{ background: 'none', color: '#667eea', border: 'none', padding: '9px 16px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>{expanded ? 'Hide details' : 'View details'}</button>
          </div>
        )}

        {expanded && (
          <div style={{ marginTop: '16px', borderTop: '1px solid #e8eaf0', paddingTop: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
              {isOnline && iv.meetingLink && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <div style={{ fontSize: '11px', color: '#999', fontWeight: '600', textTransform: 'uppercase', marginBottom: '4px' }}>Meeting Link</div>
                  <a href={iv.meetingLink} target="_blank" rel="noopener noreferrer" style={{ color: '#1a73e8', fontSize: '13px', wordBreak: 'break-all' }}>{iv.meetingLink}</a>
                </div>
              )}
              {!isOnline && iv.location && <Detail label="Full Address">{iv.location}</Detail>}
              {iv.recruiterId?.fullName && <Detail label="Recruiter">{iv.recruiterId.fullName}</Detail>}
              {iv.instructions && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <div style={{ fontSize: '11px', color: '#999', fontWeight: '600', textTransform: 'uppercase', marginBottom: '4px' }}>Instructions</div>
                  <div style={{ color: '#444', fontSize: '13px', lineHeight: 1.7, whiteSpace: 'pre-line' }}>{iv.instructions}</div>
                </div>
              )}
              {iv.rescheduleReason && <Detail label="Reschedule Reason">{iv.rescheduleReason}</Detail>}
              {iv.cancellationReason && <Detail label="Cancellation Reason">{iv.cancellationReason}</Detail>}
            </div>
          </div>
        )}

        {iv.status === 'cancelled' && iv.cancellationReason && (
          <div style={{ marginTop: '14px', background: '#ffebee', borderRadius: '8px', padding: '12px 16px', fontSize: '13px', color: '#b71c1c' }}>
            <strong>Cancelled:</strong> {iv.cancellationReason}
          </div>
        )}

        {iv.feedback && (
          <div style={{ marginTop: '14px', background: '#f8f9ff', borderRadius: '8px', padding: '12px 16px', fontSize: '13px', color: '#333', lineHeight: 1.5 }}>
            <strong>Feedback:</strong> {iv.feedback}
          </div>
        )}
      </div>
    </div>
  );
};

const FILTERS = [
  { key: 'all', label: 'All' }, { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' }, { key: 'cancelled', label: 'Cancelled' },
];

const MyInterviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  const fetchInterviews = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`/interviews/candidate/interviews?filter=${filter}`);
      setInterviews(res.data.data || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load interviews.');
    } finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { fetchInterviews(); }, [fetchInterviews]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {FILTERS.map((f) => (
            <button key={f.key} onClick={() => setFilter(f.key)} style={{
              padding: '6px 16px', borderRadius: '16px', fontSize: '12px', fontWeight: '700', cursor: 'pointer',
              border: filter === f.key ? '2px solid #667eea' : '2px solid transparent',
              background: filter === f.key ? '#f0f0ff' : '#f5f5f5', color: filter === f.key ? '#667eea' : '#666',
            }}>{f.label}</button>
          ))}
        </div>
        <button onClick={fetchInterviews} style={{ background: 'none', border: '1px solid #e1e4e8', color: '#667eea', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>Refresh</button>
      </div>

      {error && <div style={{ background: '#ffebee', color: '#c62828', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>{error}</div>}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>Loading interviews…</div>
      ) : interviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px', color: '#999', background: '#f8f9ff', borderRadius: '12px', border: '1px dashed #e1e4e8' }}>
          <p style={{ fontSize: '16px', marginBottom: '8px' }}>No interviews found.</p>
          <p style={{ fontSize: '13px' }}>When a recruiter schedules an interview it appears here and you get an email.</p>
        </div>
      ) : (
        interviews.map((iv) => <InterviewCard key={iv._id} iv={iv} />)
      )}
    </div>
  );
};

export default MyInterviews;
