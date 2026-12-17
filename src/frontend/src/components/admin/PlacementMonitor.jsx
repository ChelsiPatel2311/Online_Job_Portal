import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';

const STATUS_COLORS = {
  upcoming:  { color: '#1565c0', bg: '#e3f2fd' },
  ongoing:   { color: '#e65100', bg: '#fff3e0' },
  completed: { color: '#1b5e20', bg: '#e8f5e9' },
};

const formatDate = (d) => {
  if (!d) return 'N/A';
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const StatCard = ({ label, value, color, sub }) => (
  <div style={{
    background: `${color}12`, border: `1px solid ${color}30`,
    borderRadius: '12px', padding: '18px 20px',
    borderLeft: `4px solid ${color}`,
  }}>
    <div style={{ fontSize: '30px', fontWeight: '800', color, marginBottom: '4px' }}>{value}</div>
    <div style={{ fontSize: '13px', color: '#555', fontWeight: '600' }}>{label}</div>
    {sub && <div style={{ fontSize: '12px', color: '#999', marginTop: '3px' }}>{sub}</div>}
  </div>
);

const PlacementMonitor = () => {
  const [data,        setData]        = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState('');
  const [pdfBusy,     setPdfBusy]     = useState(false);
  const [activeTab,   setActiveTab]   = useState('overview');   // overview | drives | candidates | companies
  const [startDate,   setStartDate]   = useState('');
  const [endDate,     setEndDate]     = useState('');
  const [driveFilter, setDriveFilter] = useState('all');
  const [candSearch,  setCandSearch]  = useState('');

  useEffect(() => { fetchReport(); }, []);

  const fetchReport = async () => {
    try {
      setLoading(true); setError('');
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate)   params.endDate   = endDate;
      const res = await axiosInstance.get('/reports/placement', { params });
      setData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load placement data.');
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    if (!data) return;
    const rows = [
      ['Placement Report'],
      ['Generated', new Date().toLocaleString('en-IN')],
      [],
      ['=== SUMMARY ==='],
      ['Metric', 'Value'],
      ['Total Applications', data.summary.totalApplications],
      ['Applied',            data.summary.applied],
      ['Shortlisted',        data.summary.shortlisted],
      ['Selected',           data.summary.selected],
      ['Rejected',           data.summary.rejected],
      ['Placement Rate',     data.summary.placementRate],
      ['Conversion Rate (Shortlisted→Selected)', data.summary.conversionRate],
      [],
      ['=== DRIVES ==='],
      ['Total Drives', data.drives.totalDrives],
      ['Upcoming',     data.drives.upcomingDrives],
      ['Ongoing',      data.drives.ongoingDrives],
      ['Completed',    data.drives.completedDrives],
      ['Total Vacancies', data.drives.totalVacancies],
      [],
      ['=== COMPANY BREAKDOWN ==='],
      ['Company', 'Total', 'Shortlisted', 'Selected', 'Rejected'],
      ...data.companyBreakdown.map(c => [c.company, c.total, c.shortlisted, c.selected, c.rejected]),
      [],
      ['=== SELECTED CANDIDATES ==='],
      ['Name', 'Email', 'Job Title', 'Company', 'Location'],
      ...data.selectedCandidates.map(c => [c.candidateName, c.candidateEmail, c.jobTitle, c.companyName, c.location]),
    ];
    const csv  = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `placement-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ── PDF download (server-rendered, structured report) ──────────────────────
  const downloadPDF = async () => {
    setPdfBusy(true);
    try {
      const params = { type: 'placement' };
      if (startDate) params.startDate = startDate;
      if (endDate)   params.endDate   = endDate;
      const res = await axiosInstance.get('/reports/pdf', { params, responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `placement-report-${new Date().toISOString().split('T')[0]}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      let message = 'Failed to generate the placement PDF.';
      try {
        const text = await err.response?.data?.text?.();
        if (text) message = JSON.parse(text).message || message;
      } catch { /* keep default */ }
      setError(message);
    } finally {
      setPdfBusy(false);
    }
  };

  // ── Filtered drives ─────────────────────────────────────────────────────────
  const filteredDrives = (data?.driveBreakdown || []).filter(d =>
    driveFilter === 'all' || d.status === driveFilter
  );

  // ── Filtered candidates ─────────────────────────────────────────────────────
  const filteredCandidates = (data?.selectedCandidates || []).filter(c => {
    if (!candSearch) return true;
    const q = candSearch.toLowerCase();
    return (
      c.candidateName.toLowerCase().includes(q)  ||
      c.companyName.toLowerCase().includes(q)    ||
      c.jobTitle.toLowerCase().includes(q)
    );
  });

  const tabs = [
    { id: 'overview',   label: '📊 Overview'   },
    { id: 'companies',  label: '🏢 Companies'  },
    { id: 'drives',     label: '🎓 Drives'     },
    { id: 'candidates', label: '🎉 Placed'     },
  ];

  return (
    <div>
      {/* ── Toolbar ── */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: '24px' }}>
        <div>
          <label style={labelStyle}>From</label>
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>To</label>
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} style={inputStyle} />
        </div>
        <button
          onClick={fetchReport} disabled={loading}
          style={{ padding: '9px 22px', background: loading ? '#ccc' : 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '700', fontSize: '13px' }}
        >
          {loading ? 'Loading…' : '↻ Refresh'}
        </button>
        {data && (
          <button
            onClick={downloadCSV}
            style={{ padding: '9px 22px', background: '#28a745', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '13px' }}
          >
            ⬇ Download CSV
          </button>
        )}
        {data && (
          <button
            onClick={downloadPDF}
            disabled={pdfBusy}
            style={{ padding: '9px 22px', background: '#dc2626', color: 'white', border: 'none', borderRadius: '8px', cursor: pdfBusy ? 'wait' : 'pointer', fontWeight: '700', fontSize: '13px', opacity: pdfBusy ? 0.7 : 1 }}
          >
            {pdfBusy ? 'Building PDF…' : '⬇ Download PDF'}
          </button>
        )}
      </div>

      {error && (
        <div style={{ background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '13px' }}>
          {error}
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: '80px', color: '#999' }}>
          <div style={{ fontSize: '40px', marginBottom: '14px' }}>⏳</div>
          <p>Loading placement data…</p>
        </div>
      )}

      {!loading && data && (
        <>
          {/* ── Tabs ── */}
          <div style={{ display: 'flex', gap: '4px', borderBottom: '2px solid #e8eaf0', marginBottom: '28px', flexWrap: 'wrap' }}>
            {tabs.map(t => (
              <button
                key={t.id} onClick={() => setActiveTab(t.id)}
                style={{
                  padding: '11px 20px', border: 'none', background: 'none', cursor: 'pointer',
                  fontWeight: activeTab === t.id ? '800' : '500',
                  fontSize: '14px',
                  color:  activeTab === t.id ? '#667eea' : '#666',
                  borderBottom: activeTab === t.id ? '3px solid #667eea' : '3px solid transparent',
                  marginBottom: '-2px', transition: 'all 0.15s',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* ══════════════════ OVERVIEW TAB ══════════════════ */}
          {activeTab === 'overview' && (
            <div>
              {/* Application pipeline stat cards */}
              <h3 style={sectionTitle}>Application Pipeline</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '28px' }}>
                <StatCard label="Total Applications" value={data.summary.totalApplications} color="#667eea" />
                <StatCard label="Applied"             value={data.summary.applied}           color="#1565c0" />
                <StatCard label="Shortlisted"         value={data.summary.shortlisted}       color="#e65100" />
                <StatCard label="Selected / Placed"   value={data.summary.selected}          color="#1b5e20" sub={`Placement Rate: ${data.summary.placementRate}`} />
                <StatCard label="Rejected"            value={data.summary.rejected}          color="#b71c1c" />
              </div>

              {/* Rate cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
                {[
                  { label: 'Overall Placement Rate',              value: data.summary.placementRate,    color: '#28a745', desc: 'Selected ÷ Total Applications' },
                  { label: 'Shortlist → Selection Conversion',    value: data.summary.conversionRate,   color: '#667eea', desc: 'Selected ÷ Shortlisted' },
                ].map(r => (
                  <div key={r.label} style={{ background: `${r.color}10`, border: `1px solid ${r.color}30`, borderRadius: '12px', padding: '20px 22px' }}>
                    <div style={{ fontSize: '36px', fontWeight: '900', color: r.color, marginBottom: '6px' }}>{r.value}</div>
                    <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px', marginBottom: '4px' }}>{r.label}</div>
                    <div style={{ fontSize: '12px', color: '#888' }}>{r.desc}</div>
                  </div>
                ))}
              </div>

              {/* Drives summary */}
              <h3 style={sectionTitle}>Placement Drives</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '14px', marginBottom: '28px' }}>
                <StatCard label="Total Drives"     value={data.drives.totalDrives}     color="#667eea" />
                <StatCard label="Upcoming"         value={data.drives.upcomingDrives}  color="#1565c0" />
                <StatCard label="Ongoing"          value={data.drives.ongoingDrives}   color="#e65100" />
                <StatCard label="Completed"        value={data.drives.completedDrives} color="#1b5e20" />
                <StatCard label="Total Vacancies"  value={data.drives.totalVacancies}  color="#764ba2" />
              </div>

              {/* Monthly trend table */}
              {data.monthlyTrend && data.monthlyTrend.length > 0 && (
                <>
                  <h3 style={sectionTitle}>Monthly Application Trend</h3>
                  <div style={{ overflowX: 'auto', marginBottom: '10px' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr style={theadRow}>
                          {['Month', 'Applications', 'Selected', 'Selection Rate'].map(h => (
                            <th key={h} style={th}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {data.monthlyTrend.map((row, i) => {
                          const rate = row.applied > 0 ? ((row.selected / row.applied) * 100).toFixed(1) : '0.0';
                          return (
                            <tr key={row.month} style={{ background: i % 2 === 0 ? 'white' : '#fafafa' }}>
                              <td style={td}>{row.month}</td>
                              <td style={td}>{row.applied}</td>
                              <td style={{ ...td, color: '#1b5e20', fontWeight: '700' }}>{row.selected}</td>
                              <td style={td}>
                                <span style={{ background: parseFloat(rate) > 10 ? '#e8f5e9' : '#fff3e0', color: parseFloat(rate) > 10 ? '#1b5e20' : '#e65100', padding: '3px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: '700' }}>
                                  {rate}%
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ══════════════════ COMPANIES TAB ══════════════════ */}
          {activeTab === 'companies' && (
            <div>
              <h3 style={sectionTitle}>Company-wise Placement Breakdown</h3>
              {data.companyBreakdown.length === 0 ? (
                <EmptyState msg="No application data available." />
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={tableStyle}>
                    <thead>
                      <tr style={theadRow}>
                        {['#', 'Company', 'Total', 'Shortlisted', 'Selected', 'Rejected', 'Selection Rate'].map(h => (
                          <th key={h} style={th}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.companyBreakdown.map((c, i) => {
                        const rate = c.total > 0 ? ((c.selected / c.total) * 100).toFixed(1) : '0.0';
                        return (
                          <tr key={c.company} style={{ background: i % 2 === 0 ? 'white' : '#fafafa' }}>
                            <td style={{ ...td, color: '#999', fontWeight: '600' }}>{i + 1}</td>
                            <td style={{ ...td, fontWeight: '700', color: '#1a1a2e' }}>{c.company}</td>
                            <td style={td}>{c.total}</td>
                            <td style={{ ...td, color: '#e65100', fontWeight: '600' }}>{c.shortlisted}</td>
                            <td style={{ ...td, color: '#1b5e20', fontWeight: '700' }}>{c.selected}</td>
                            <td style={{ ...td, color: '#b71c1c' }}>{c.rejected}</td>
                            <td style={td}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{ flex: 1, background: '#f0f0ff', borderRadius: '8px', height: '8px', minWidth: '60px' }}>
                                  <div style={{ width: `${Math.min(parseFloat(rate), 100)}%`, background: 'linear-gradient(90deg,#667eea,#28a745)', borderRadius: '8px', height: '100%', transition: 'width 0.4s' }} />
                                </div>
                                <span style={{ fontSize: '12px', fontWeight: '700', color: '#555', whiteSpace: 'nowrap' }}>{rate}%</span>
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

          {/* ══════════════════ DRIVES TAB ══════════════════ */}
          {activeTab === 'drives' && (
            <div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ ...sectionTitle, margin: 0 }}>Placement Drives</h3>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px' }}>
                  {['all', 'upcoming', 'ongoing', 'completed'].map(s => (
                    <button
                      key={s} onClick={() => setDriveFilter(s)}
                      style={{
                        padding: '6px 13px', borderRadius: '14px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', border: 'none',
                        background: driveFilter === s ? '#667eea' : '#f0f0ff',
                        color:      driveFilter === s ? 'white'   : '#667eea',
                        textTransform: 'capitalize',
                      }}
                    >
                      {s === 'all' ? `All (${data.driveBreakdown.length})` : s}
                    </button>
                  ))}
                </div>
              </div>

              {filteredDrives.length === 0 ? (
                <EmptyState msg="No drives found." />
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '18px' }}>
                  {filteredDrives.map(d => {
                    const sc = STATUS_COLORS[d.status] || { color: '#555', bg: '#f5f5f5' };
                    return (
                      <div key={d._id} style={{ background: 'white', borderRadius: '14px', border: `1px solid ${sc.color}30`, borderTop: `4px solid ${sc.color}`, padding: '20px', boxShadow: '0 3px 12px rgba(0,0,0,0.05)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                          <h4 style={{ fontWeight: '800', color: '#1a1a2e', fontSize: '16px', margin: 0 }}>{d.companyName}</h4>
                          <span style={{ ...sc, padding: '3px 11px', borderRadius: '10px', fontSize: '11px', fontWeight: '700', textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
                            {d.status}
                          </span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '13px' }}>
                          {[
                            { label: 'Drive Date',  value: formatDate(d.driveDate) },
                            { label: 'Vacancies',   value: d.numberOfVacancies },
                            { label: 'Venue',       value: d.venue },
                            { label: 'Coordinator', value: d.coordinator },
                          ].map(f => (
                            <div key={f.label}>
                              <div style={{ fontSize: '11px', color: '#999', fontWeight: '600', textTransform: 'uppercase', marginBottom: '2px' }}>{f.label}</div>
                              <div style={{ fontWeight: '600', color: '#333' }}>{f.value || 'N/A'}</div>
                            </div>
                          ))}
                        </div>
                        {d.eligibleBranches && d.eligibleBranches.length > 0 && (
                          <div style={{ marginTop: '12px' }}>
                            <div style={{ fontSize: '11px', color: '#999', fontWeight: '600', textTransform: 'uppercase', marginBottom: '5px' }}>Eligible Branches</div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                              {d.eligibleBranches.map((b, i) => (
                                <span key={i} style={{ background: '#f0f0ff', color: '#667eea', padding: '2px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: '500' }}>{b}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ══════════════════ PLACED CANDIDATES TAB ══════════════════ */}
          {activeTab === 'candidates' && (
            <div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap' }}>
                <h3 style={{ ...sectionTitle, margin: 0 }}>
                  🎉 Placed Candidates
                  <span style={{ marginLeft: '10px', background: '#28a745', color: 'white', padding: '2px 10px', borderRadius: '10px', fontSize: '13px', fontWeight: '700' }}>
                    {data.summary.selected}
                  </span>
                </h3>
                <input
                  type="text"
                  placeholder="Search name, company, or job..."
                  value={candSearch}
                  onChange={e => setCandSearch(e.target.value)}
                  style={{ marginLeft: 'auto', border: '2px solid #e1e4e8', borderRadius: '8px', padding: '8px 14px', fontSize: '13px', outline: 'none', minWidth: '220px' }}
                />
              </div>

              {filteredCandidates.length === 0 ? (
                <EmptyState msg={data.summary.selected === 0 ? 'No candidates have been selected yet.' : 'No candidates match your search.'} />
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={tableStyle}>
                    <thead>
                      <tr style={theadRow}>
                        {['#', 'Candidate', 'Email', 'Job Title', 'Company', 'Location'].map(h => (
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
                              <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg,#28a745,#1b5e20)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '800', fontSize: '14px', flexShrink: 0 }}>
                                {(c.candidateName || 'C')[0].toUpperCase()}
                              </div>
                              <span style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>{c.candidateName}</span>
                            </div>
                          </td>
                          <td style={{ ...td, color: '#667eea', fontSize: '12px' }}>{c.candidateEmail}</td>
                          <td style={{ ...td, fontWeight: '600' }}>{c.jobTitle}</td>
                          <td style={td}>{c.companyName}</td>
                          <td style={{ ...td, color: '#888' }}>{c.location || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

// ── Shared helpers ────────────────────────────────────────────────────────────
const EmptyState = ({ msg }) => (
  <div style={{ textAlign: 'center', padding: '60px', color: '#999', background: '#f8f9ff', borderRadius: '12px', border: '1px dashed #e1e4e8' }}>
    <div style={{ fontSize: '36px', marginBottom: '12px' }}>📭</div>
    <p style={{ fontSize: '15px', fontWeight: '600' }}>{msg}</p>
  </div>
);

const labelStyle = { display: 'block', fontWeight: '600', fontSize: '12px', color: '#555', marginBottom: '5px' };
const inputStyle = { border: '2px solid #e1e4e8', borderRadius: '8px', padding: '8px 12px', fontSize: '13px', outline: 'none' };
const sectionTitle = { fontSize: '16px', fontWeight: '800', color: '#1a1a2e', marginBottom: '14px', marginTop: 0 };
const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: '13px' };
const theadRow = { background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' };
const th = { padding: '11px 16px', color: 'white', textAlign: 'left', fontWeight: '600', whiteSpace: 'nowrap' };
const td = { padding: '11px 16px', color: '#444', verticalAlign: 'middle' };

export default PlacementMonitor;
