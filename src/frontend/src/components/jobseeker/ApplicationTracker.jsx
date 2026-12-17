import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { formatDate } from '../../utils/helpers';

const STATUS_CONFIG = {
  applied:     { bg: '#e3f2fd', color: '#1565c0', label: 'Applied',     icon: '📋', step: 0 },
  shortlisted: { bg: '#fff3e0', color: '#e65100', label: 'Shortlisted', icon: '⭐', step: 1 },
  selected:    { bg: '#e8f5e9', color: '#1b5e20', label: 'Selected',    icon: '🎉', step: 3 },
  rejected:    { bg: '#ffebee', color: '#b71c1c', label: 'Rejected',    icon: '❌', step: 2 },
};

// ── Status Timeline component ───────────────────────────────────────────────
const StatusTimeline = ({ history = [], currentStatus }) => {
  if (!history || history.length === 0) {
    // Fallback: synthesise a single entry from current status
    history = [{ status: currentStatus, note: 'Current status', changedAt: null }];
  }

  return (
    <div style={{ padding: '4px 0' }}>
      <div style={{ fontSize: '12px', color: '#999', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>
        Application Timeline
      </div>
      <div style={{ position: 'relative' }}>
        {/* Vertical connector line */}
        {history.length > 1 && (
          <div style={{
            position: 'absolute', left: '11px', top: '24px',
            width: '2px', height: `calc(100% - 36px)`,
            background: 'linear-gradient(to bottom, #667eea44, #667eea11)',
          }} />
        )}
        {history.map((entry, i) => {
          const cfg = STATUS_CONFIG[entry.status] || { bg: '#f5f5f5', color: '#555', label: entry.status, icon: '🔵' };
          const isLatest = i === history.length - 1;
          return (
            <div key={i} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', marginBottom: i < history.length - 1 ? '16px' : 0 }}>
              {/* Dot */}
              <div style={{
                width: '24px', height: '24px', borderRadius: '50%',
                background: isLatest ? cfg.color : '#e0e0e0',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '12px', flexShrink: 0, zIndex: 1,
                boxShadow: isLatest ? `0 0 0 3px ${cfg.bg}` : 'none',
                border: isLatest ? `2px solid ${cfg.color}` : '2px solid #e0e0e0',
              }}>
                <span style={{ fontSize: '10px' }}>{isLatest ? cfg.icon : '✓'}</span>
              </div>
              {/* Content */}
              <div style={{ flex: 1, paddingBottom: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{
                    background: cfg.bg, color: cfg.color,
                    padding: '2px 10px', borderRadius: '10px',
                    fontSize: '12px', fontWeight: '700', textTransform: 'capitalize',
                  }}>
                    {cfg.label}
                  </span>
                  {isLatest && (
                    <span style={{ background: '#667eea', color: 'white', padding: '1px 7px', borderRadius: '6px', fontSize: '10px', fontWeight: '700' }}>
                      CURRENT
                    </span>
                  )}
                </div>
                {entry.note && (
                  <div style={{ color: '#555', fontSize: '12px', marginTop: '4px', lineHeight: '1.5' }}>
                    {entry.note}
                  </div>
                )}
                {entry.changedAt && (
                  <div style={{ color: '#aaa', fontSize: '11px', marginTop: '2px' }}>
                    {new Date(entry.changedAt).toLocaleString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ── Withdraw confirm modal ──────────────────────────────────────────────────
const WithdrawModal = ({ app, onConfirm, onCancel }) => (
  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000, padding: '20px' }}>
    <div style={{ background: 'white', borderRadius: '16px', padding: '32px', maxWidth: '400px', width: '100%', textAlign: 'center', boxShadow: '0 25px 60px rgba(0,0,0,0.25)' }}>
      <div style={{ fontSize: '44px', marginBottom: '14px' }}>↩️</div>
      <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>Withdraw Application?</h3>
      <p style={{ color: '#555', fontSize: '14px', lineHeight: '1.6', marginBottom: '6px' }}>
        You are about to withdraw your application for
      </p>
      <p style={{ color: '#667eea', fontWeight: '700', fontSize: '15px', marginBottom: '20px' }}>
        {app?.jobId?.title} — {app?.jobId?.companyName}
      </p>
      <p style={{ color: '#888', fontSize: '12px', marginBottom: '24px' }}>
        This action cannot be undone. You will need to re-apply if you change your mind.
      </p>
      <div style={{ display: 'flex', gap: '12px' }}>
        <button onClick={onCancel} style={{ flex: 1, padding: '12px', background: '#f5f5f5', color: '#333', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}>Keep It</button>
        <button onClick={onConfirm} style={{ flex: 1, padding: '12px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' }}>Yes, Withdraw</button>
      </div>
    </div>
  </div>
);

// ── Main Component ─────────────────────────────────────────────────────────
const ApplicationTracker = () => {
  const [applications,  setApplications]  = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState('');
  const [selected,      setSelected]      = useState(null);   // detail modal
  const [withdrawApp,   setWithdrawApp]   = useState(null);   // withdraw confirm
  const [withdrawing,   setWithdrawing]   = useState(false);
  const [filterStatus,  setFilterStatus]  = useState('all');
  const [searchQuery,   setSearchQuery]   = useState('');
  const [toast,         setToast]         = useState(null);

  useEffect(() => { fetchApplications(); }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/applications/applicant/applications');
      setApplications(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleWithdraw = async () => {
    if (!withdrawApp) return;
    try {
      setWithdrawing(true);
      await axiosInstance.delete(`/applications/${withdrawApp._id}`);
      setApplications(prev => prev.filter(a => a._id !== withdrawApp._id));
      setWithdrawApp(null);
      showToast('Application withdrawn successfully.', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Withdraw failed. Please try again.', 'error');
      setWithdrawApp(null);
    } finally {
      setWithdrawing(false);
    }
  };

  // Derived filtered list
  const displayed = useCallback(() => {
    let result = [...applications];
    if (filterStatus !== 'all') result = result.filter(a => a.applicationStatus === filterStatus);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(a =>
        (a.jobId?.title       || '').toLowerCase().includes(q) ||
        (a.jobId?.companyName || '').toLowerCase().includes(q) ||
        (a.jobId?.location    || '').toLowerCase().includes(q)
      );
    }
    return result;
  }, [applications, filterStatus, searchQuery])();

  // Counts per status for the filter pills
  const counts = applications.reduce((acc, a) => {
    acc[a.applicationStatus] = (acc[a.applicationStatus] || 0) + 1;
    return acc;
  }, {});

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '60px', color: '#999' }}>
      <div style={{ fontSize: '36px', marginBottom: '12px' }}>⏳</div>
      Loading your applications...
    </div>
  );

  return (
    <div>
      {/* ── Toast ── */}
      {toast && (
        <div style={{
          position: 'fixed', top: '20px', right: '20px', zIndex: 10001,
          background: toast.type === 'error' ? '#dc3545' : toast.type === 'info' ? '#17a2b8' : '#28a745',
          color: 'white', borderRadius: '12px', padding: '14px 20px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.2)', maxWidth: '360px',
          display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontWeight: '600',
        }}>
          <span>{toast.type === 'error' ? '❌' : toast.type === 'info' ? 'ℹ️' : '✅'}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* ── Withdraw modal ── */}
      {withdrawApp && (
        <WithdrawModal
          app={withdrawApp}
          onConfirm={handleWithdraw}
          onCancel={() => setWithdrawApp(null)}
        />
      )}

      {/* ── Error banner ── */}
      {error && (
        <div style={{ background: '#ffebee', color: '#c62828', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
          {error}
        </div>
      )}

      {/* ── Summary stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'Total',       value: applications.length,          color: '#667eea' },
          { label: 'Applied',     value: counts.applied     || 0,      color: '#1565c0' },
          { label: 'Shortlisted', value: counts.shortlisted || 0,      color: '#e65100' },
          { label: 'Selected',    value: counts.selected    || 0,      color: '#1b5e20' },
          { label: 'Rejected',    value: counts.rejected    || 0,      color: '#b71c1c' },
        ].map(s => (
          <div key={s.label} style={{ background: `${s.color}12`, border: `1px solid ${s.color}25`, borderRadius: '10px', padding: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '22px', fontWeight: '800', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '11px', color: '#666', fontWeight: '600', marginTop: '2px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── Search + filter row ── */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '18px' }}>
        {/* Search */}
        <div style={{ flex: 1, minWidth: '200px', display: 'flex', background: 'white', border: '2px solid #e1e4e8', borderRadius: '10px', alignItems: 'center', padding: '0 4px' }}>
          <span style={{ padding: '0 10px', color: '#aaa', fontSize: '15px' }}>🔍</span>
          <input
            type="text"
            placeholder="Search by job title or company..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ flex: 1, border: 'none', outline: 'none', padding: '9px 4px', fontSize: '13px', background: 'transparent' }}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: '17px', padding: '0 8px' }}>×</button>
          )}
        </div>

        {/* Status filter pills */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {[
            { key: 'all',         label: `All (${applications.length})`,        color: '#667eea', bg: '#f0f0ff' },
            { key: 'applied',     label: `Applied (${counts.applied||0})`,      color: '#1565c0', bg: '#e3f2fd' },
            { key: 'shortlisted', label: `Shortlisted (${counts.shortlisted||0})`, color: '#e65100', bg: '#fff3e0' },
            { key: 'selected',    label: `Selected (${counts.selected||0})`,    color: '#1b5e20', bg: '#e8f5e9' },
            { key: 'rejected',    label: `Rejected (${counts.rejected||0})`,    color: '#b71c1c', bg: '#ffebee' },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilterStatus(f.key)}
              style={{
                padding: '6px 13px', borderRadius: '16px', fontSize: '12px', fontWeight: '700',
                cursor: 'pointer',
                border:      filterStatus === f.key ? `2px solid ${f.color}` : '2px solid transparent',
                background:  filterStatus === f.key ? f.bg : '#f5f5f5',
                color:       filterStatus === f.key ? f.color : '#666',
                transition:  'all 0.15s',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Refresh */}
        <button
          onClick={fetchApplications}
          style={{ background: 'none', border: '1px solid #e1e4e8', color: '#667eea', padding: '7px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap' }}
        >
          ↻ Refresh
        </button>
      </div>

      {/* ── Empty state ── */}
      {applications.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px', color: '#999', background: '#f8f9ff', borderRadius: '12px', border: '1px dashed #e1e4e8' }}>
          <div style={{ fontSize: '40px', marginBottom: '14px' }}>📭</div>
          <p style={{ fontSize: '16px', fontWeight: '600', marginBottom: '6px' }}>No applications yet.</p>
          <p style={{ fontSize: '13px' }}>Start applying for jobs to track them here.</p>
        </div>
      )}

      {/* ── No filter match ── */}
      {applications.length > 0 && displayed.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#999', background: '#f8f9ff', borderRadius: '12px', border: '1px dashed #e1e4e8' }}>
          <p style={{ fontSize: '15px', fontWeight: '600' }}>No applications match your current filter.</p>
          <button onClick={() => { setFilterStatus('all'); setSearchQuery(''); }} style={{ marginTop: '10px', background: 'none', border: '1px solid #667eea', color: '#667eea', padding: '7px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>
            Clear Filters
          </button>
        </div>
      )}

      {/* ── Table ── */}
      {displayed.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                {['Job Title', 'Company', 'Location', 'Applied Date', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', color: 'white', textAlign: 'left', fontSize: '13px', fontWeight: '600', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayed.map((app, i) => {
                const cfg = STATUS_CONFIG[app.applicationStatus] || { bg: '#f5f5f5', color: '#333', label: app.applicationStatus, icon: '🔵' };
                const canWithdraw = app.applicationStatus === 'applied';
                return (
                  <tr key={app._id} style={{ background: i % 2 === 0 ? 'white' : '#fafafa', transition: 'background 0.15s' }}>
                    <td style={{ padding: '12px 16px', fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>
                      {app.jobId?.title || 'N/A'}
                    </td>
                    <td style={{ padding: '12px 16px', color: '#555', fontSize: '13px' }}>
                      {app.jobId?.companyName || 'N/A'}
                    </td>
                    <td style={{ padding: '12px 16px', color: '#888', fontSize: '12px' }}>
                      {app.jobId?.location || '—'}
                    </td>
                    <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px', whiteSpace: 'nowrap' }}>
                      {formatDate(app.appliedDate)}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ ...cfg, padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '700', textTransform: 'capitalize', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        {cfg.icon} {cfg.label}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => setSelected(app)}
                          style={{ background: '#667eea', color: 'white', border: 'none', padding: '6px 13px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                        >
                          View Details
                        </button>
                        {canWithdraw && (
                          <button
                            onClick={() => setWithdrawApp(app)}
                            disabled={withdrawing}
                            style={{ background: '#ffebee', color: '#c62828', border: '1px solid #ef9a9a', padding: '6px 13px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                          >
                            Withdraw
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Detail + Timeline Modal ── */}
      {selected && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px' }}
          onClick={() => setSelected(null)}
        >
          <div
            style={{ background: 'white', borderRadius: '16px', maxWidth: '620px', width: '100%', boxShadow: '0 25px 60px rgba(0,0,0,0.3)', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal header */}
            <div style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', padding: '24px 28px', borderRadius: '16px 16px 0 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: '800', color: 'white', margin: '0 0 4px' }}>
                    {selected.jobId?.title || 'Application Details'}
                  </h2>
                  <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '14px', margin: 0 }}>
                    {selected.jobId?.companyName} {selected.jobId?.location ? `· ${selected.jobId.location}` : ''}
                  </p>
                </div>
                <button onClick={() => setSelected(null)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '18px', color: 'white' }}>×</button>
              </div>
            </div>

            <div style={{ padding: '28px' }}>
              {/* Current status */}
              {(() => {
                const cfg = STATUS_CONFIG[selected.applicationStatus] || { bg: '#f5f5f5', color: '#333', label: selected.applicationStatus, icon: '🔵' };
                return (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
                    <span style={{ ...cfg, padding: '6px 16px', borderRadius: '12px', fontSize: '14px', fontWeight: '700', textTransform: 'capitalize', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      {cfg.icon} {cfg.label}
                    </span>
                    <span style={{ color: '#999', fontSize: '13px' }}>Current status</span>
                  </div>
                );
              })()}

              {/* Details grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
                {[
                  { label: 'Job Title',    value: selected.jobId?.title },
                  { label: 'Company',      value: selected.jobId?.companyName },
                  { label: 'Location',     value: selected.jobId?.location },
                  { label: 'Job Type',     value: selected.jobId?.employmentType },
                  { label: 'Applied Date', value: formatDate(selected.appliedDate) },
                  { label: 'Deadline',     value: selected.jobId?.applicationDeadline ? formatDate(selected.jobId.applicationDeadline) : 'N/A' },
                  { label: 'Salary Range', value: selected.jobId?.salaryRange?.min ? `₹${selected.jobId.salaryRange.min}–${selected.jobId.salaryRange.max} LPA` : 'Not disclosed' },
                  { label: 'Vacancies',    value: selected.jobId?.numberOfVacancies },
                ].map(f => (
                  <div key={f.label} style={{ padding: '10px 14px', background: '#f8f9ff', borderRadius: '8px' }}>
                    <div style={{ fontSize: '11px', color: '#999', fontWeight: '600', textTransform: 'uppercase', marginBottom: '3px' }}>{f.label}</div>
                    <div style={{ fontWeight: '600', color: '#1a1a2e', fontSize: '14px', textTransform: 'capitalize' }}>{f.value || 'N/A'}</div>
                  </div>
                ))}
              </div>

              {/* Required Skills */}
              {selected.jobId?.requiredSkills?.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ fontSize: '12px', color: '#999', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px' }}>Required Skills</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {selected.jobId.requiredSkills.map((s, i) => (
                      <span key={i} style={{ background: '#f0f0ff', color: '#667eea', padding: '3px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: '500' }}>{s}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Recruiter Note */}
              {selected.recruiterNote && (
                <div style={{ background: '#fff3e0', border: '1px solid #ffcc02', borderRadius: '8px', padding: '12px 16px', marginBottom: '20px' }}>
                  <div style={{ fontSize: '12px', color: '#e65100', fontWeight: '700', marginBottom: '4px' }}>📝 Recruiter Note</div>
                  <div style={{ color: '#555', fontSize: '13px', lineHeight: '1.6' }}>{selected.recruiterNote}</div>
                </div>
              )}

              {/* ── Status Timeline ── */}
              <div style={{ background: '#f8f9ff', borderRadius: '12px', padding: '18px 20px', border: '1px solid #e8eaf0' }}>
                <StatusTimeline history={selected.statusHistory} currentStatus={selected.applicationStatus} />
              </div>

              {/* Withdraw button (only if still applied) */}
              {selected.applicationStatus === 'applied' && (
                <button
                  onClick={() => { setSelected(null); setWithdrawApp(selected); }}
                  style={{ marginTop: '16px', width: '100%', padding: '11px', background: '#ffebee', color: '#c62828', border: '1px solid #ef9a9a', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' }}
                >
                  ↩️ Withdraw Application
                </button>
              )}

              <button
                onClick={() => setSelected(null)}
                style={{ marginTop: '12px', width: '100%', padding: '12px', background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '15px' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicationTracker;
