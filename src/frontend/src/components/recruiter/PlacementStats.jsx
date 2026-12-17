import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';

const formatDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const StatCard = ({ label, value, color, sub }) => (
  <div style={{
    background: `${color}12`, border: `1px solid ${color}30`,
    borderRadius: '12px', padding: '18px 20px',
    borderLeft: `4px solid ${color}`,
  }}>
    <div style={{ fontSize: '28px', fontWeight: '800', color, marginBottom: '4px' }}>{value}</div>
    <div style={{ fontSize: '13px', color: '#555', fontWeight: '600' }}>{label}</div>
    {sub && <div style={{ fontSize: '12px', color: '#888', marginTop: '3px' }}>{sub}</div>}
  </div>
);

const PlacementStats = () => {
  const [data,       setData]       = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [activeTab,  setActiveTab]  = useState('summary');   // summary | jobs | placed
  const [jobFilter,  setJobFilter]  = useState('all');       // all | active | expired
  const [candSearch, setCandSearch] = useState('');

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      setLoading(true); setError('');
      const res = await axiosInstance.get('/recruiter/placement-stats');
      setData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load placement stats.');
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    if (!data) return;
    const rows = [
      ['Recruiter Placement Stats Report'],
      ['Generated', new Date().toLocaleString('en-IN')],
      [],
      ['=== SUMMARY ==='],
      ['Total Jobs',          data.summary.totalJobs],
      ['Total Applications',  data.summary.totalApplications],
      ['Shortlisted',         data.summary.shortlisted],
      ['Selected / Placed',   data.summary.selected],
      ['Rejected',            data.summary.rejected],
      ['Placement Rate',      data.summary.placementRate],
      ['Conversion Rate',     data.summary.conversionRate],
      [],
      ['=== PER JOB BREAKDOWN ==='],
      ['Job Title', 'Company', 'Status', 'Total', 'Shortlisted', 'Selected', 'Rejected', 'Rate'],
      ...data.perJob.map(j => [j.title, j.companyName, j.jobStatus, j.total, j.shortlisted, j.selected, j.rejected, `${j.rate}%`]),
      [],
      ['=== PLACED CANDIDATES ==='],
      ['Name', 'Email', 'Job Title', 'Company', 'Location'],
      ...data.recentSelected.map(c => [c.candidateName, c.candidateEmail, c.jobTitle, c.companyName, c.location]),
    ];
    const csv  = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `placement-stats-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredJobs = (data?.perJob || []).filter(j =>
    jobFilter === 'all' || j.jobStatus === jobFilter
  );

  const filteredCandidates = (data?.recentSelected || []).filter(c => {
    if (!candSearch) return true;
    const q = candSearch.toLowerCase();
    return (
      c.candidateName.toLowerCase().includes(q) ||
      c.jobTitle.toLowerCase().includes(q)      ||
      c.companyName.toLowerCase().includes(q)
    );
  });

  const tabs = [
    { id: 'summary', label: '📊 Summary'       },
    { id: 'jobs',    label: '💼 Per Job'        },
    { id: 'placed',  label: '🎉 Placed Candidates' },
  ];

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '60px', color: '#999' }}>
      <div style={{ fontSize: '36px', marginBottom: '12px' }}>⏳</div>
      <p>Loading placement stats…</p>
    </div>
  );

  if (error) return (
    <div style={{ background: '#ffebee', color: '#c62828', padding: '14px 18px', borderRadius: '8px', fontSize: '13px' }}>
      {error}
      <button onClick={fetchStats} style={{ marginLeft: '12px', background: 'none', border: '1px solid #c62828', color: '#c62828', padding: '4px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>Retry</button>
    </div>
  );

  if (!data) return null;

  return (
    <div>
      {/* ── Header row ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#1a1a2e', margin: '0 0 4px' }}>Placement Overview</h2>
          <p style={{ color: '#666', fontSize: '13px', margin: 0 }}>Aggregate hiring funnel across all your job postings.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={fetchStats} style={{ background: 'none', border: '1px solid #e1e4e8', color: '#667eea', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>↻ Refresh</button>
          <button onClick={downloadCSV} style={{ background: '#28a745', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '700' }}>⬇ CSV</button>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: 'flex', gap: '4px', borderBottom: '2px solid #e8eaf0', marginBottom: '24px' }}>
        {tabs.map(t => (
          <button
            key={t.id} onClick={() => setActiveTab(t.id)}
            style={{
              padding: '10px 18px', border: 'none', background: 'none', cursor: 'pointer',
              fontWeight: activeTab === t.id ? '800' : '500', fontSize: '13px',
              color:  activeTab === t.id ? '#667eea' : '#666',
              borderBottom: activeTab === t.id ? '3px solid #667eea' : '3px solid transparent',
              marginBottom: '-2px', transition: 'all 0.15s',
            }}
          >
            {t.label}
            {t.id === 'placed' && data.summary.selected > 0 && (
              <span style={{ marginLeft: '6px', background: '#28a745', color: 'white', padding: '1px 7px', borderRadius: '8px', fontSize: '10px', fontWeight: '700' }}>
                {data.summary.selected}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ══════════════════ SUMMARY TAB ══════════════════ */}
      {activeTab === 'summary' && (
        <div>
          {/* Pipeline stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '14px', marginBottom: '24px' }}>
            <StatCard label="Jobs Posted"         value={data.summary.totalJobs}         color="#667eea" />
            <StatCard label="Total Applications"  value={data.summary.totalApplications} color="#764ba2" />
            <StatCard label="Shortlisted"         value={data.summary.shortlisted}        color="#e65100" />
            <StatCard label="Selected / Placed"   value={data.summary.selected}           color="#1b5e20" sub={`Rate: ${data.summary.placementRate}`} />
            <StatCard label="Rejected"            value={data.summary.rejected}           color="#b71c1c" />
          </div>

          {/* Rate highlight cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '24px' }}>
            {[
              { label: 'Overall Placement Rate',             value: data.summary.placementRate,   color: '#28a745', desc: 'Selected ÷ Total Applications' },
              { label: 'Shortlist → Selection Conversion',   value: data.summary.conversionRate,  color: '#667eea', desc: 'Selected ÷ Shortlisted' },
            ].map(r => (
              <div key={r.label} style={{ background: `${r.color}10`, border: `1px solid ${r.color}30`, borderRadius: '12px', padding: '20px 22px' }}>
                <div style={{ fontSize: '38px', fontWeight: '900', color: r.color, marginBottom: '6px' }}>{r.value}</div>
                <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px', marginBottom: '4px' }}>{r.label}</div>
                <div style={{ fontSize: '12px', color: '#888' }}>{r.desc}</div>
              </div>
            ))}
          </div>

          {/* Visual funnel */}
          {data.summary.totalApplications > 0 && (
            <div style={{ background: '#f8f9ff', borderRadius: '14px', padding: '22px', border: '1px solid #e8eaf0' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#1a1a2e', marginBottom: '18px', marginTop: 0 }}>Hiring Funnel</h3>
              {[
                { label: 'Applied',     value: data.summary.totalApplications, color: '#667eea' },
                { label: 'Shortlisted', value: data.summary.shortlisted,        color: '#e65100' },
                { label: 'Selected',    value: data.summary.selected,           color: '#28a745' },
              ].map((stage, i) => {
                const pct = data.summary.totalApplications > 0
                  ? Math.max(8, Math.round((stage.value / data.summary.totalApplications) * 100))
                  : 8;
                return (
                  <div key={stage.label} style={{ marginBottom: i < 2 ? '14px' : 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <span style={{ fontWeight: '600', fontSize: '13px', color: '#333' }}>{stage.label}</span>
                      <span style={{ fontWeight: '800', fontSize: '13px', color: stage.color }}>
                        {stage.value} ({pct}%)
                      </span>
                    </div>
                    <div style={{ background: '#e8eaf0', borderRadius: '8px', height: '10px' }}>
                      <div style={{
                        width: `${pct}%`, background: stage.color,
                        borderRadius: '8px', height: '100%',
                        transition: 'width 0.6s ease',
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {data.summary.totalApplications === 0 && (
            <EmptyState msg="No applications yet. Post a job to start receiving candidates." />
          )}
        </div>
      )}

      {/* ══════════════════ PER JOB TAB ══════════════════ */}
      {activeTab === 'jobs' && (
        <div>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '18px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', color: '#666', fontWeight: '600' }}>Filter:</span>
            {['all', 'active', 'expired', 'pending'].map(s => (
              <button
                key={s} onClick={() => setJobFilter(s)}
                style={{
                  padding: '5px 13px', borderRadius: '14px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', border: 'none',
                  background: jobFilter === s ? '#667eea' : '#f0f0ff',
                  color:      jobFilter === s ? 'white'   : '#667eea',
                  textTransform: 'capitalize',
                }}
              >
                {s}
              </button>
            ))}
          </div>

          {filteredJobs.length === 0 ? (
            <EmptyState msg="No jobs match the selected filter." />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead>
                  <tr style={theadRow}>
                    {['Job Title', 'Status', 'Total', 'Shortlisted', 'Selected', 'Rejected', 'Rate'].map(h => (
                      <th key={h} style={th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredJobs.map((job, i) => {
                    const jsc = JOB_STATUS_COLORS[job.jobStatus] || { color: '#555', bg: '#f5f5f5' };
                    return (
                      <tr key={job.jobId} style={{ background: i % 2 === 0 ? 'white' : '#fafafa' }}>
                        <td style={td}>
                          <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>{job.title}</div>
                          <div style={{ fontSize: '11px', color: '#999', marginTop: '2px' }}>{job.location || '—'}</div>
                        </td>
                        <td style={td}>
                          <span style={{ ...jsc, padding: '3px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '700', textTransform: 'capitalize' }}>
                            {job.jobStatus}
                          </span>
                        </td>
                        <td style={td}>{job.total}</td>
                        <td style={{ ...td, color: '#e65100', fontWeight: '600' }}>{job.shortlisted}</td>
                        <td style={{ ...td, color: '#1b5e20', fontWeight: '700' }}>{job.selected}</td>
                        <td style={{ ...td, color: '#b71c1c' }}>{job.rejected}</td>
                        <td style={td}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ flex: 1, background: '#f0f0ff', borderRadius: '8px', height: '8px', minWidth: '50px' }}>
                              <div style={{ width: `${Math.min(parseFloat(job.rate), 100)}%`, background: 'linear-gradient(90deg,#667eea,#28a745)', borderRadius: '8px', height: '100%' }} />
                            </div>
                            <span style={{ fontSize: '12px', fontWeight: '700', color: '#555', whiteSpace: 'nowrap' }}>{job.rate}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════ PLACED CANDIDATES TAB ══════════════════ */}
      {activeTab === 'placed' && (
        <div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#1a1a2e', margin: 0 }}>
              Recently Placed Candidates
            </h3>
            <input
              type="text"
              placeholder="Search name, job, or company..."
              value={candSearch}
              onChange={e => setCandSearch(e.target.value)}
              style={{ marginLeft: 'auto', border: '2px solid #e1e4e8', borderRadius: '8px', padding: '7px 13px', fontSize: '13px', outline: 'none', minWidth: '200px' }}
            />
          </div>

          {filteredCandidates.length === 0 ? (
            <EmptyState msg={data.summary.selected === 0 ? 'No candidates have been selected yet.' : 'No candidates match your search.'} />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead>
                  <tr style={theadRow}>
                    {['#', 'Candidate', 'Job Title', 'Company', 'Location', 'Selected On'].map(h => (
                      <th key={h} style={th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredCandidates.map((c, i) => (
                    <tr key={c._id} style={{ background: i % 2 === 0 ? 'white' : '#f9fff9' }}>
                      <td style={{ ...td, color: '#999', fontWeight: '600' }}>{i + 1}</td>
                      <td style={td}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg,#28a745,#1b5e20)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '800', fontSize: '13px', flexShrink: 0 }}>
                            {(c.candidateName || 'C')[0].toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>{c.candidateName}</div>
                            <div style={{ fontSize: '11px', color: '#667eea' }}>{c.candidateEmail}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ ...td, fontWeight: '600' }}>{c.jobTitle}</td>
                      <td style={td}>{c.companyName}</td>
                      <td style={{ ...td, color: '#888' }}>{c.location}</td>
                      <td style={{ ...td, color: '#666', whiteSpace: 'nowrap' }}>{formatDate(c.selectedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const EmptyState = ({ msg }) => (
  <div style={{ textAlign: 'center', padding: '60px', color: '#999', background: '#f8f9ff', borderRadius: '12px', border: '1px dashed #e1e4e8' }}>
    <div style={{ fontSize: '36px', marginBottom: '12px' }}>📭</div>
    <p style={{ fontSize: '15px', fontWeight: '600' }}>{msg}</p>
  </div>
);

const JOB_STATUS_COLORS = {
  active:  { color: '#1b5e20', bg: '#e8f5e9' },
  pending: { color: '#e65100', bg: '#fff3e0' },
  expired: { color: '#b71c1c', bg: '#ffebee' },
};

const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: '13px' };
const theadRow   = { background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' };
const th         = { padding: '11px 16px', color: 'white', textAlign: 'left', fontWeight: '600', whiteSpace: 'nowrap' };
const td         = { padding: '11px 16px', color: '#444', verticalAlign: 'middle' };

export default PlacementStats;
