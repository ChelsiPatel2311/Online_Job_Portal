import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import {
  fmtInterviewDate, fmtInterviewTime, fmtDuration, STATUS_META,
} from '../../utils/interviewFormat';

const grad = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';

const StatusBadge = ({ status }) => {
  const s = STATUS_META[status] || { label: status, bg: '#f5f5f5', color: '#333' };
  return (
    <span style={{ ...s, padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '700', textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
      {s.label}
    </span>
  );
};

const FILTERS = [
  { key: 'all', label: 'All' }, { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' }, { key: 'cancelled', label: 'Cancelled' },
  { key: 'online', label: 'Online' }, { key: 'offline', label: 'Offline' },
];

/**
 * Read-only interview monitor for coordinators and admins.
 * `endpoint` decides the scope (coordinator sees their college students, admin sees all).
 * Neither role can modify interview data — there are no mutating controls here.
 */
const InterviewMonitor = ({ endpoint, title, subtitle }) => {
  const [interviews, setInterviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [scopedToCollege, setScopedToCollege] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`${endpoint}?filter=${filter}`);
      const d = res.data.data || {};
      setInterviews(d.interviews || []);
      setStats(d.stats || null);
      setScopedToCollege(!!d.scopedToCollege);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load interviews.');
    } finally { setLoading(false); }
  }, [endpoint, filter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return (
    <div>
      <div style={{ marginBottom: '18px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' }}>{title}</h1>
        <p style={{ color: '#666', fontSize: '14px' }}>{subtitle}</p>
        {scopedToCollege && <p style={{ color: '#667eea', fontSize: '13px', marginTop: '6px', fontWeight: '600' }}>Showing interviews for students of your college.</p>}
      </div>

      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: '12px', marginBottom: '20px' }}>
          {[
            ['Total', stats.total, '#667eea'], ['Upcoming', stats.upcoming, '#1565c0'],
            ['Completed', stats.completed, '#1b5e20'], ['Cancelled', stats.cancelled, '#b71c1c'],
            ['Online', stats.online, '#00897b'], ['Offline', stats.offline, '#e65100'],
            ['No Show', stats.noShow, '#6a1b9a'],
          ].map(([lbl, val, col]) => (
            <div key={lbl} style={{ background: '#fff', border: '1px solid #e8eaf0', borderLeft: `4px solid ${col}`, borderRadius: '10px', padding: '14px' }}>
              <div style={{ fontSize: '24px', fontWeight: '800', color: col }}>{val ?? 0}</div>
              <div style={{ fontSize: '12px', color: '#888', fontWeight: '600' }}>{lbl}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '18px' }}>
        {FILTERS.map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)} style={{
            padding: '6px 16px', borderRadius: '16px', fontSize: '12px', fontWeight: '700', cursor: 'pointer',
            border: filter === f.key ? '2px solid #667eea' : '2px solid transparent',
            background: filter === f.key ? '#f0f0ff' : '#f5f5f5', color: filter === f.key ? '#667eea' : '#666',
          }}>{f.label}</button>
        ))}
      </div>

      {error && <div style={{ background: '#ffebee', color: '#c62828', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>{error}</div>}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>Loading interviews…</div>
      ) : interviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px', color: '#999', background: '#f8f9ff', borderRadius: '12px', border: '1px dashed #e1e4e8' }}>
          No interviews found for this filter.
        </div>
      ) : (
        <div style={{ overflowX: 'auto', background: '#fff', borderRadius: '12px', border: '1px solid #e8eaf0' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '760px' }}>
            <thead>
              <tr style={{ background: grad }}>
                {['Candidate', 'Type', 'Position', 'Date & Time', 'Mode', 'Details', 'Status'].map((h) => (
                  <th key={h} style={{ padding: '12px 14px', color: '#fff', textAlign: 'left', fontSize: '12px', fontWeight: '700' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {interviews.map((iv, i) => (
                <tr key={iv._id} style={{ background: i % 2 === 0 ? '#fff' : '#fafafa', borderTop: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '13px' }}>{iv.candidateId?.fullName || '—'}</div>
                    <div style={{ color: '#888', fontSize: '11px' }}>{iv.candidateId?.email || ''}</div>
                  </td>
                  <td style={{ padding: '12px 14px', fontSize: '12px', color: '#555', textTransform: 'capitalize' }}>{iv.candidateType === 'student' ? 'Student' : 'Job Seeker'}</td>
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ fontWeight: '600', color: '#1a1a2e', fontSize: '13px' }}>{iv.jobTitle || '—'}</div>
                    <div style={{ color: '#888', fontSize: '11px' }}>{iv.companyName || ''}</div>
                  </td>
                  <td style={{ padding: '12px 14px', fontSize: '12px', color: '#555' }}>
                    {fmtInterviewDate(iv.interviewDate)}<br />{fmtInterviewTime(iv.interviewTime)}{iv.duration ? ` · ${fmtDuration(iv.duration)}` : ''}
                  </td>
                  <td style={{ padding: '12px 14px', fontSize: '12px', color: '#555' }}>{iv.mode === 'online' ? '🌐 Online' : '🏢 Offline'}</td>
                  <td style={{ padding: '12px 14px', fontSize: '12px', color: '#555', maxWidth: '200px' }}>
                    {iv.mode === 'online'
                      ? <span style={{ wordBreak: 'break-all', color: '#1a73e8' }}>{iv.meetingLink || iv.meetingPlatform || '—'}</span>
                      : [iv.location, iv.room].filter(Boolean).join(' — ') || '—'}
                  </td>
                  <td style={{ padding: '12px 14px' }}><StatusBadge status={iv.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default InterviewMonitor;
