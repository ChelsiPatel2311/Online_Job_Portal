import React, { useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';

// ── Stat card ─────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, color }) => (
  <div style={{
    background: `${color}12`,
    border: `1.5px solid ${color}35`,
    borderRadius: '12px',
    padding: '20px 16px',
    textAlign: 'center',
    minWidth: '120px',
  }}>
    <div style={{ fontSize: '30px', fontWeight: '800', color }}>{value ?? '—'}</div>
    <div style={{ fontSize: '12px', color: '#666', marginTop: '5px', fontWeight: '600' }}>{label}</div>
  </div>
);

// ── Section heading ───────────────────────────────────────────────────────────
const SectionHead = ({ title }) => (
  <h3 style={{
    fontSize: '15px', fontWeight: '700', color: '#1a1a2e',
    margin: '24px 0 12px', paddingBottom: '8px',
    borderBottom: '2px solid #e8eaf0',
  }}>{title}</h3>
);

// ── Table wrapper ─────────────────────────────────────────────────────────────
const DataTable = ({ heads, rows }) => (
  <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid #e8eaf0' }}>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          {heads.map(h => (
            <th key={h} style={{
              padding: '11px 14px', color: 'white', textAlign: 'left',
              fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap',
            }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr>
            <td colSpan={heads.length} style={{ padding: '32px', textAlign: 'center', color: '#999', fontSize: '14px' }}>
              No data available
            </td>
          </tr>
        ) : rows.map((cells, i) => (
          <tr key={i} style={{ background: i % 2 === 0 ? 'white' : '#fafafa' }}>
            {cells.map((cell, j) => (
              <td key={j} style={{
                padding: '10px 14px', fontSize: '13px', color: '#444',
                borderBottom: '1px solid #f0f0f0',
              }}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// ── Status badge ──────────────────────────────────────────────────────────────
const Badge = ({ status }) => {
  const map = {
    applied:     { bg: '#e3f2fd', color: '#1565c0' },
    shortlisted: { bg: '#fff3e0', color: '#e65100' },
    selected:    { bg: '#e8f5e9', color: '#1b5e20' },
    rejected:    { bg: '#ffebee', color: '#b71c1c' },
    active:      { bg: '#e8f5e9', color: '#1b5e20' },
    expired:     { bg: '#ffebee', color: '#b71c1c' },
    pending:     { bg: '#fff3e0', color: '#e65100' },
    upcoming:    { bg: '#fff3e0', color: '#e65100' },
    ongoing:     { bg: '#e3f2fd', color: '#1565c0' },
    completed:   { bg: '#e8f5e9', color: '#1b5e20' },
  };
  const s = map[status] || { bg: '#f5f5f5', color: '#333' };
  return (
    <span style={{
      background: s.bg, color: s.color, padding: '3px 10px',
      borderRadius: '10px', fontSize: '11px', fontWeight: '700',
      textTransform: 'capitalize',
    }}>{status}</span>
  );
};

const fmt = (date) =>
  date ? new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

// ─────────────────────────────────────────────────────────────────────────────

const GenerateReport = () => {
  const [reportType, setReportType] = useState('');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [pdfBusy, setPdfBusy]       = useState(false);
  const [startDate, setStartDate]   = useState('');
  const [endDate, setEndDate]       = useState('');

  // ── Generate report ─────────────────────────────────────────────────────────
  const generateReport = async () => {
    if (!reportType) return;
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate)   params.endDate   = endDate;
      const res = await axiosInstance.get(`/reports/${reportType}`, { params });
      setReportData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate report.');
    } finally {
      setLoading(false);
    }
  };

  // ── CSV download ────────────────────────────────────────────────────────────
  const downloadCSV = () => {
    if (!reportData) return;
    const rows = [];
    if (reportType === 'users') {
      rows.push(['Metric', 'Value']);
      rows.push(['Total Users',    reportData.totalUsers]);
      rows.push(['Verified Users', reportData.verifiedUsers]);
      rows.push(['Active Users',   reportData.activeUsers]);
      Object.entries(reportData.usersByRole || {}).forEach(([role, count]) =>
        rows.push([`${role} count`, count])
      );
    } else if (reportType === 'jobs') {
      rows.push(['Title', 'Company', 'Location', 'Type', 'Vacancies', 'Status', 'Deadline']);
      (reportData.jobs || []).forEach(j => rows.push([
        j.title, j.companyName, j.location, j.employmentType,
        j.numberOfVacancies, j.jobStatus, fmt(j.applicationDeadline),
      ]));
    } else if (reportType === 'applications') {
      rows.push(['Applicant', 'Email', 'Job', 'Company', 'Status', 'Applied Date']);
      (reportData.applications || []).forEach(a => rows.push([
        a.applicantId?.fullName || 'N/A', a.applicantId?.email || 'N/A',
        a.jobId?.title || 'N/A', a.jobId?.companyName || 'N/A',
        a.applicationStatus, fmt(a.appliedDate),
      ]));
    } else if (reportType === 'placement') {
      rows.push(['Candidate', 'Email', 'Job Title', 'Company', 'Location', 'Selected At']);
      (reportData.selectedCandidates || []).forEach(c => rows.push([
        c.candidateName, c.candidateEmail, c.jobTitle, c.companyName, c.location, fmt(c.selectedAt),
      ]));
    }
    const csv  = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = `${reportType}-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ── PDF download (server-rendered, structured report) ──────────────────────
  const downloadPDF = async () => {
    if (!reportType) return;
    setPdfBusy(true);
    try {
      const params = { type: reportType };
      if (startDate) params.startDate = startDate;
      if (endDate)   params.endDate   = endDate;
      const res = await axiosInstance.get('/reports/pdf', { params, responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${reportType}-report-${new Date().toISOString().split('T')[0]}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      let message = 'Failed to generate the PDF report.';
      try {
        const text = await err.response?.data?.text?.();
        if (text) message = JSON.parse(text).message || message;
      } catch { /* keep default */ }
      alert(message);
    } finally {
      setPdfBusy(false);
    }
  };

  // ── Render report ───────────────────────────────────────────────────────────
  const renderReport = () => {
    if (!reportData) return null;

    if (reportType === 'users') {
      return (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '14px', marginBottom: '24px' }}>
            <StatCard label="Total Users"    value={reportData.totalUsers}    color="#667eea" />
            <StatCard label="Verified Users" value={reportData.verifiedUsers} color="#28a745" />
            <StatCard label="Active Users"   value={reportData.activeUsers}   color="#17a2b8" />
          </div>
          <SectionHead title="Users by Role" />
          <DataTable
            heads={['Role', 'Count']}
            rows={Object.entries(reportData.usersByRole || {}).map(([role, count]) => [
              <span style={{ textTransform: 'capitalize', fontWeight: '600' }}>{role}</span>,
              <strong>{count}</strong>,
            ])}
          />
        </div>
      );
    }

    if (reportType === 'jobs') {
      return (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '14px', marginBottom: '24px' }}>
            <StatCard label="Total Jobs"      value={reportData.totalJobs}      color="#667eea" />
            <StatCard label="Active Jobs"     value={reportData.activeJobs}     color="#28a745" />
            <StatCard label="Expired Jobs"    value={reportData.expiredJobs}    color="#ff6b6b" />
            <StatCard label="Total Vacancies" value={reportData.totalVacancies} color="#ffc107" />
          </div>
          <SectionHead title="All Jobs" />
          <DataTable
            heads={['Job Title', 'Company', 'Location', 'Type', 'Vacancies', 'Deadline', 'Status']}
            rows={(reportData.jobs || []).map(j => [
              <strong>{j.title}</strong>,
              j.companyName,
              j.location,
              <span style={{ textTransform: 'capitalize' }}>{j.employmentType}</span>,
              j.numberOfVacancies,
              fmt(j.applicationDeadline),
              <Badge status={j.jobStatus} />,
            ])}
          />
        </div>
      );
    }

    if (reportType === 'applications') {
      const abs = reportData.applicationsByStatus || {};
      return (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '14px', marginBottom: '24px' }}>
            <StatCard label="Total"       value={reportData.totalApplications} color="#667eea" />
            <StatCard label="Applied"     value={abs.applied}                  color="#17a2b8" />
            <StatCard label="Shortlisted" value={abs.shortlisted}              color="#ffc107" />
            <StatCard label="Selected"    value={abs.selected}                 color="#28a745" />
            <StatCard label="Rejected"    value={abs.rejected}                 color="#ff6b6b" />
          </div>
          <SectionHead title="All Applications" />
          <DataTable
            heads={['Applicant', 'Email', 'Job Title', 'Company', 'Applied Date', 'Status']}
            rows={(reportData.applications || []).map(a => [
              <strong>{a.applicantId?.fullName || 'N/A'}</strong>,
              a.applicantId?.email || 'N/A',
              a.jobId?.title       || 'N/A',
              a.jobId?.companyName || 'N/A',
              fmt(a.appliedDate),
              <Badge status={a.applicationStatus} />,
            ])}
          />
        </div>
      );
    }

    if (reportType === 'placement') {
      const {
        summary = {}, drives = {},
        companyBreakdown = [], driveBreakdown = [],
        selectedCandidates = [], monthlyTrend = [],
      } = reportData;
      return (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '14px', marginBottom: '16px' }}>
            <StatCard label="Total Applications" value={summary.totalApplications} color="#667eea" />
            <StatCard label="Applied"            value={summary.applied}           color="#17a2b8" />
            <StatCard label="Shortlisted"        value={summary.shortlisted}       color="#ffc107" />
            <StatCard label="Selected"           value={summary.selected}          color="#28a745" />
            <StatCard label="Rejected"           value={summary.rejected}          color="#ff6b6b" />
            <StatCard label="Placement Rate"     value={summary.placementRate}     color="#764ba2" />
            <StatCard label="Conversion Rate"    value={summary.conversionRate}    color="#20c997" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '14px', marginBottom: '24px' }}>
            <StatCard label="Total Drives"    value={drives.totalDrives}     color="#667eea" />
            <StatCard label="Upcoming"        value={drives.upcomingDrives}  color="#ffc107" />
            <StatCard label="Ongoing"         value={drives.ongoingDrives}   color="#17a2b8" />
            <StatCard label="Completed"       value={drives.completedDrives} color="#28a745" />
            <StatCard label="Total Vacancies" value={drives.totalVacancies}  color="#764ba2" />
          </div>

          <SectionHead title="Company-wise Breakdown" />
          <DataTable
            heads={['Company', 'Total', 'Shortlisted', 'Selected', 'Rejected']}
            rows={companyBreakdown.map(c => [
              <strong>{c.company}</strong>,
              c.total,
              c.shortlisted,
              <strong style={{ color: '#28a745' }}>{c.selected}</strong>,
              <span style={{ color: '#ff6b6b' }}>{c.rejected}</span>,
            ])}
          />

          <SectionHead title="Placement Drives" />
          <DataTable
            heads={['Company', 'Drive Date', 'Venue', 'Vacancies', 'Status', 'Coordinator']}
            rows={driveBreakdown.map(d => [
              <strong>{d.companyName}</strong>,
              fmt(d.driveDate),
              d.venue,
              d.numberOfVacancies,
              <Badge status={d.status} />,
              d.coordinator,
            ])}
          />

          {monthlyTrend.length > 0 && (
            <>
              <SectionHead title="Monthly Trend (Last 6 Months)" />
              <DataTable
                heads={['Month', 'Applications', 'Selected']}
                rows={monthlyTrend.map(m => [
                  m.month,
                  m.applied,
                  <strong style={{ color: '#28a745' }}>{m.selected}</strong>,
                ])}
              />
            </>
          )}

          <SectionHead title={`Selected Candidates (${selectedCandidates.length})`} />
          <DataTable
            heads={['Candidate', 'Email', 'Job Title', 'Company', 'Location', 'Selected On']}
            rows={selectedCandidates.map(c => [
              <strong>{c.candidateName}</strong>,
              c.candidateEmail,
              c.jobTitle,
              c.companyName,
              c.location,
              fmt(c.selectedAt),
            ])}
          />
        </div>
      );
    }

    return null;
  };

  // ────────────────────────────────────────────────────────────────────────────

  return (
    <div>
      {error && (
        <div style={{ background: '#ffebee', color: '#c62828', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
          {error}
        </div>
      )}

      {/* ── Controls ── */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px', alignItems: 'flex-end' }}>
        <div>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '13px', color: '#333' }}>
            Report Type
          </label>
          <select
            value={reportType}
            onChange={(e) => { setReportType(e.target.value); setReportData(null); setError(''); }}
            style={{
              border: '2px solid #e1e4e8', borderRadius: '8px',
              padding: '10px 14px', fontSize: '14px', outline: 'none',
              minWidth: '200px', background: 'white',
            }}
          >
            <option value="">— Select Report Type —</option>
            <option value="applications">Applications Report</option>
            <option value="jobs">Jobs Report</option>
            <option value="users">Users Report</option>
            <option value="placement">Placement Report</option>
          </select>
        </div>

        {/* Date range — only for applications & placement */}
        {(reportType === 'applications' || reportType === 'placement') && (
          <>
            <div>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '13px', color: '#333' }}>
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={{ border: '2px solid #e1e4e8', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', outline: 'none' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '13px', color: '#333' }}>
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                style={{ border: '2px solid #e1e4e8', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', outline: 'none' }}
              />
            </div>
          </>
        )}

        <button
          onClick={generateReport}
          disabled={loading || !reportType}
          style={{
            background: loading || !reportType
              ? '#ccc'
              : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white', border: 'none',
            padding: '10px 24px', borderRadius: '8px',
            cursor: loading || !reportType ? 'not-allowed' : 'pointer',
            fontWeight: '700', fontSize: '14px',
          }}
        >
          {loading ? 'Generating…' : '📊 Generate Report'}
        </button>

        {reportData && (
          <button
            onClick={downloadCSV}
            style={{
              background: '#28a745', color: 'white', border: 'none',
              padding: '10px 24px', borderRadius: '8px',
              cursor: 'pointer', fontWeight: '700', fontSize: '14px',
            }}
          >
            ⬇ Download CSV
          </button>
        )}
        {reportData && (
          <button
            onClick={downloadPDF}
            disabled={pdfBusy}
            style={{
              background: '#dc2626', color: 'white', border: 'none',
              padding: '10px 24px', borderRadius: '8px',
              cursor: pdfBusy ? 'wait' : 'pointer', fontWeight: '700', fontSize: '14px',
              opacity: pdfBusy ? 0.7 : 1,
            }}
          >
            {pdfBusy ? 'Building PDF…' : '⬇ Download PDF'}
          </button>
        )}
      </div>

      {/* ── Placeholder ── */}
      {!reportType && (
        <div style={{
          background: '#f8f9ff', borderRadius: '12px', padding: '56px 24px',
          border: '2px dashed #e1e4e8', textAlign: 'center',
        }}>
          <div style={{ fontSize: '40px', marginBottom: '14px' }}>📊</div>
          <p style={{ fontSize: '15px', fontWeight: '600', color: '#555', marginBottom: '6px' }}>
            Select a report type to get started
          </p>
          <p style={{ fontSize: '13px', color: '#aaa' }}>
            Choose Applications, Jobs, Users or Placement from the dropdown above
          </p>
        </div>
      )}

      {/* ── Report output ── */}
      {reportData && (
        <div style={{ background: '#f8f9ff', borderRadius: '12px', padding: '24px', border: '1px solid #e8eaf0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#1a1a2e', margin: 0, textTransform: 'capitalize' }}>
              {reportType} Report
            </h3>
            {(startDate || endDate) && (
              <span style={{ fontSize: '12px', color: '#888', background: '#fff', border: '1px solid #e1e4e8', padding: '4px 10px', borderRadius: '6px' }}>
                {startDate && `From: ${startDate}`}{startDate && endDate && '  ·  '}{endDate && `To: ${endDate}`}
              </span>
            )}
          </div>
          {renderReport()}
        </div>
      )}
    </div>
  );
};

export default GenerateReport;
