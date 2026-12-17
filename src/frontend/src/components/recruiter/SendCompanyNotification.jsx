import { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';

const inp = {
  width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px',
  padding: '10px 14px', fontSize: '14px', outline: 'none', fontFamily: 'inherit',
  boxSizing: 'border-box',
};
const lbl = {
  display: 'block', fontWeight: '600', marginBottom: '6px',
  fontSize: '13px', color: '#333',
};
const SectionTitle = ({ children }) => (
  <div style={{
    fontSize: '13px', fontWeight: '800', color: '#1565c0',
    textTransform: 'uppercase', letterSpacing: '0.8px',
    borderBottom: '2px solid #e3f2fd', paddingBottom: '8px',
    marginBottom: '16px', marginTop: '24px',
  }}>
    {children}
  </div>
);

const SendCompanyNotification = () => {
  const [candidates,  setCandidates]  = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectAll,   setSelectAll]   = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [fetching,    setFetching]    = useState(true);
  const [error,       setError]       = useState('');
  const [success,     setSuccess]     = useState('');
  const [sent,        setSent]        = useState(false);

  // Company & drive details
  const [company, setCompany] = useState({
    companyName:      '',
    industryType:     '',
    companyWebsite:   '',
    jobTitle:         '',
    jobRole:          '',
    salaryPackage:    '',
    driveDate:        '',
    venue:            '',
    numberOfVacancies:'',
    minimumCgpa:      '',
    eligibleBranches: '',
    selectionProcess: '',
    jobDescription:   '',
  });

  // Notification message
  const [notifTitle,   setNotifTitle]   = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifType,    setNotifType]    = useState('announcement');

  const [errors, setErrors] = useState({});

  useEffect(() => { fetchCandidates(); }, []);

  const fetchCandidates = async () => {
    try {
      setFetching(true);
      const jobsRes = await axiosInstance.get('/jobs/recruiter/jobs');
      const jobs    = jobsRes.data.data || [];
      const all     = [];
      await Promise.allSettled(
        jobs.slice(0, 20).map(async (job) => {
          try {
            const appRes = await axiosInstance.get(`/applications/job/${job._id}`);
            const apps   = appRes.data.data || [];
            apps.forEach(app => {
              const uid = app.applicantId?._id || app.applicantId;
              if (uid && !all.find(c => c.userId === uid)) {
                all.push({
                  userId:   uid,
                  fullName: app.applicantId?.fullName || 'Candidate',
                  email:    app.applicantId?.email    || '',
                  jobTitle: job.title,
                  status:   app.applicationStatus,
                });
              }
            });
          } catch { /* skip */ }
        })
      );
      setCandidates(all);
    } catch (err) {
      console.error('Fetch candidates failed:', err.message);
    } finally {
      setFetching(false);
    }
  };

  const setField = (f, v) => {
    setCompany(p => ({ ...p, [f]: v }));
    if (errors[f]) setErrors(p => ({ ...p, [f]: '' }));
  };

  const toggleCandidate = (uid) =>
    setSelectedIds(p => p.includes(uid) ? p.filter(x => x !== uid) : [...p, uid]);

  const toggleSelectAll = () => {
    if (selectAll) { setSelectedIds([]); setSelectAll(false); }
    else           { setSelectedIds(candidates.map(c => c.userId)); setSelectAll(true); }
  };

  // Auto-build message from company details
  const buildMessage = () => {
    const lines = [];
    if (company.companyName)       lines.push(`Company: ${company.companyName}`);
    if (company.industryType)      lines.push(`Industry: ${company.industryType}`);
    if (company.jobTitle)          lines.push(`Position: ${company.jobTitle}`);
    if (company.jobRole)           lines.push(`Role: ${company.jobRole}`);
    if (company.salaryPackage)     lines.push(`Package: ${company.salaryPackage}`);
    if (company.numberOfVacancies) lines.push(`Vacancies: ${company.numberOfVacancies}`);
    if (company.driveDate)         lines.push(`Drive Date: ${new Date(company.driveDate).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`);
    if (company.venue)             lines.push(`Venue: ${company.venue}`);
    if (company.minimumCgpa)       lines.push(`Min. CGPA: ${company.minimumCgpa}`);
    if (company.eligibleBranches)  lines.push(`Eligible Branches: ${company.eligibleBranches}`);
    if (company.selectionProcess)  lines.push(`Selection Process: ${company.selectionProcess}`);
    if (company.companyWebsite)    lines.push(`Website: ${company.companyWebsite}`);
    if (company.jobDescription)    lines.push(`\nAbout the Role:\n${company.jobDescription}`);
    return lines.join('\n');
  };

  const validate = () => {
    const errs = {};
    if (!company.companyName.trim()) errs.companyName = 'Company name is required';
    if (!company.jobTitle.trim())    errs.jobTitle    = 'Job title is required';
    if (!notifTitle.trim())          errs.notifTitle  = 'Notification title is required';
    if (selectedIds.length === 0)    errs.candidates  = 'Select at least one candidate';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    // Build final message: custom message + company details block
    const companyBlock = buildMessage();
    const finalMessage = notifMessage.trim()
      ? `${notifMessage.trim()}\n\n--- Company Details ---\n${companyBlock}`
      : companyBlock;

    try {
      setLoading(true);
      await Promise.allSettled(
        selectedIds.map(userId =>
          axiosInstance.post('/recruiter/notification', {
            userId,
            title:   notifTitle,
            message: finalMessage,
            type:    notifType,
          })
        )
      );
      setSent(true);
      setSuccess(`Company notification sent to ${selectedIds.length} candidate${selectedIds.length > 1 ? 's' : ''} successfully!`);
      // Reset form
      setCompany({ companyName:'', industryType:'', companyWebsite:'', jobTitle:'', jobRole:'', salaryPackage:'', driveDate:'', venue:'', numberOfVacancies:'', minimumCgpa:'', eligibleBranches:'', selectionProcess:'', jobDescription:'' });
      setNotifTitle(''); setNotifMessage(''); setNotifType('announcement');
      setSelectedIds([]); setSelectAll(false); setErrors({});
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send notification');
    } finally {
      setLoading(false);
    }
  };

  const handleSendAnother = () => { setSent(false); setSuccess(''); setError(''); };

  // ── Success screen ──────────────────────────────────────────────────────────
  if (sent) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ fontSize: '56px', marginBottom: '16px' }}>✅</div>
        <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#1b5e20', marginBottom: '8px' }}>
          Notification Sent!
        </h2>
        <p style={{ color: '#555', fontSize: '15px', marginBottom: '24px' }}>
          {success}
        </p>
        <p style={{ color: '#777', fontSize: '13px', marginBottom: '28px' }}>
          Candidates will see this notification in their dashboard. The notification includes all company and drive details you filled in.
        </p>
        <button
          onClick={handleSendAnother}
          style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', padding: '12px 32px', borderRadius: '10px', cursor: 'pointer', fontWeight: '700', fontSize: '15px' }}
        >
          Send Another Notification
        </button>
      </div>
    );
  }

  // ── Form ────────────────────────────────────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} noValidate>

      {error && (
        <div style={{ background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', fontWeight: '600' }}>
          {error}
        </div>
      )}

      {/* ── SECTION 1: Company Details ── */}
      <SectionTitle>Company Details</SectionTitle>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '4px' }}>
        {/* Company Name */}
        <div>
          <label style={lbl}>Company Name *</label>
          <input
            type="text" value={company.companyName}
            onChange={e => setField('companyName', e.target.value)}
            placeholder="e.g., TCS, Infosys, Wipro"
            style={{ ...inp, borderColor: errors.companyName ? '#ff4444' : '#e1e4e8' }}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = errors.companyName ? '#ff4444' : '#e1e4e8'}
          />
          {errors.companyName && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.companyName}</div>}
        </div>

        {/* Industry Type */}
        <div>
          <label style={lbl}>Industry Type</label>
          <input
            type="text" value={company.industryType}
            onChange={e => setField('industryType', e.target.value)}
            placeholder="e.g., IT, Finance, Manufacturing"
            style={inp}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = '#e1e4e8'}
          />
        </div>

        {/* Company Website */}
        <div>
          <label style={lbl}>Company Website</label>
          <input
            type="url" value={company.companyWebsite}
            onChange={e => setField('companyWebsite', e.target.value)}
            placeholder="https://company.com"
            style={inp}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = '#e1e4e8'}
          />
        </div>

        {/* Salary Package */}
        <div>
          <label style={lbl}>Salary Package</label>
          <input
            type="text" value={company.salaryPackage}
            onChange={e => setField('salaryPackage', e.target.value)}
            placeholder="e.g., 6-8 LPA, 40,000/month"
            style={inp}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = '#e1e4e8'}
          />
        </div>
      </div>

      {/* ── SECTION 2: Drive / Job Details ── */}
      <SectionTitle>Drive & Job Details</SectionTitle>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '4px' }}>
        {/* Job Title */}
        <div>
          <label style={lbl}>Job Title *</label>
          <input
            type="text" value={company.jobTitle}
            onChange={e => setField('jobTitle', e.target.value)}
            placeholder="e.g., Software Engineer"
            style={{ ...inp, borderColor: errors.jobTitle ? '#ff4444' : '#e1e4e8' }}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = errors.jobTitle ? '#ff4444' : '#e1e4e8'}
          />
          {errors.jobTitle && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.jobTitle}</div>}
        </div>

        {/* Job Role */}
        <div>
          <label style={lbl}>Job Role / Designation</label>
          <input
            type="text" value={company.jobRole}
            onChange={e => setField('jobRole', e.target.value)}
            placeholder="e.g., Full Stack Developer, Data Analyst"
            style={inp}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = '#e1e4e8'}
          />
        </div>

        {/* Number of Vacancies */}
        <div>
          <label style={lbl}>Number of Vacancies</label>
          <input
            type="number" min="1" value={company.numberOfVacancies}
            onChange={e => setField('numberOfVacancies', e.target.value)}
            placeholder="e.g., 10"
            style={inp}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = '#e1e4e8'}
          />
        </div>

        {/* Drive Date */}
        <div>
          <label style={lbl}>Drive Date</label>
          <input
            type="date" value={company.driveDate}
            onChange={e => setField('driveDate', e.target.value)}
            style={inp}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = '#e1e4e8'}
          />
        </div>

        {/* Venue */}
        <div>
          <label style={lbl}>Venue / Location</label>
          <input
            type="text" value={company.venue}
            onChange={e => setField('venue', e.target.value)}
            placeholder="e.g., Main Auditorium, Online"
            style={inp}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = '#e1e4e8'}
          />
        </div>

        {/* Minimum CGPA */}
        <div>
          <label style={lbl}>Minimum CGPA</label>
          <input
            type="number" step="0.1" min="0" max="10" value={company.minimumCgpa}
            onChange={e => setField('minimumCgpa', e.target.value)}
            placeholder="e.g., 7.0"
            style={inp}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = '#e1e4e8'}
          />
        </div>

        {/* Eligible Branches */}
        <div>
          <label style={lbl}>Eligible Branches</label>
          <input
            type="text" value={company.eligibleBranches}
            onChange={e => setField('eligibleBranches', e.target.value)}
            placeholder="e.g., CSE, IT, ECE, MCA"
            style={inp}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = '#e1e4e8'}
          />
        </div>

        {/* Selection Process */}
        <div>
          <label style={lbl}>Selection Process</label>
          <input
            type="text" value={company.selectionProcess}
            onChange={e => setField('selectionProcess', e.target.value)}
            placeholder="e.g., Aptitude → Technical → HR"
            style={inp}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = '#e1e4e8'}
          />
        </div>

        {/* Job Description — full width */}
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={lbl}>Job Description / About the Role</label>
          <textarea
            value={company.jobDescription}
            onChange={e => setField('jobDescription', e.target.value)}
            rows="3"
            placeholder="Describe the role, responsibilities, and requirements..."
            style={{ ...inp, resize: 'vertical' }}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = '#e1e4e8'}
          />
        </div>
      </div>

      {/* ── SECTION 3: Notification Message ── */}
      <SectionTitle>Notification Message</SectionTitle>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '4px' }}>
        {/* Type */}
        <div>
          <label style={lbl}>Notification Type</label>
          <select
            value={notifType}
            onChange={e => setNotifType(e.target.value)}
            style={inp}
          >
            <option value="announcement">Announcement</option>
            <option value="application">Application Update</option>
            <option value="interview">Interview / Drive</option>
          </select>
        </div>

        {/* Title */}
        <div>
          <label style={lbl}>Notification Title *</label>
          <input
            type="text" value={notifTitle}
            onChange={e => { setNotifTitle(e.target.value); if (errors.notifTitle) setErrors(p => ({ ...p, notifTitle: '' })); }}
            placeholder="e.g., Campus Drive Opportunity at TCS"
            style={{ ...inp, borderColor: errors.notifTitle ? '#ff4444' : '#e1e4e8' }}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = errors.notifTitle ? '#ff4444' : '#e1e4e8'}
          />
          {errors.notifTitle && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.notifTitle}</div>}
        </div>

        {/* Custom message — full width */}
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={lbl}>
            Additional Message <span style={{ color: '#999', fontWeight: '400' }}>(optional — company details are auto-included)</span>
          </label>
          <textarea
            value={notifMessage}
            onChange={e => setNotifMessage(e.target.value)}
            rows="3"
            placeholder="e.g., We are pleased to inform you about an exciting placement opportunity. Please register before the deadline."
            style={{ ...inp, resize: 'vertical' }}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = '#e1e4e8'}
          />
        </div>
      </div>

      {/* ── SECTION 4: Select Candidates ── */}
      <SectionTitle>Select Candidates</SectionTitle>

      {errors.candidates && (
        <div style={{ color: '#ff4444', fontSize: '13px', marginBottom: '10px', fontWeight: '600' }}>{errors.candidates}</div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <span style={{ fontSize: '13px', color: '#555', fontWeight: '600' }}>
          {fetching ? 'Loading candidates...' : `${candidates.length} candidate${candidates.length !== 1 ? 's' : ''} available`}
          {selectedIds.length > 0 && (
            <span style={{ marginLeft: '10px', background: '#667eea', color: 'white', borderRadius: '10px', padding: '2px 10px', fontSize: '12px', fontWeight: '700' }}>
              {selectedIds.length} selected
            </span>
          )}
        </span>
        {candidates.length > 0 && (
          <button
            type="button"
            onClick={toggleSelectAll}
            style={{ background: 'none', border: '1px solid #667eea', color: '#667eea', padding: '5px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
          >
            {selectAll ? 'Deselect All' : 'Select All'}
          </button>
        )}
      </div>

      {fetching ? (
        <div style={{ background: '#f8f9ff', border: '1px solid #e8eaf0', borderRadius: '8px', padding: '20px', textAlign: 'center', color: '#999', fontSize: '13px' }}>
          Loading candidates from your jobs...
        </div>
      ) : candidates.length === 0 ? (
        <div style={{ background: '#f8f9ff', border: '1px dashed #e8eaf0', borderRadius: '8px', padding: '24px', textAlign: 'center', color: '#999', fontSize: '13px' }}>
          No candidates found. Candidates appear here once they apply for your posted jobs.
        </div>
      ) : (
        <div style={{ border: `2px solid ${errors.candidates ? '#ff4444' : '#e1e4e8'}`, borderRadius: '10px', maxHeight: '220px', overflowY: 'auto', marginBottom: '4px' }}>
          {candidates.map((c, i) => (
            <label
              key={c.userId}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '10px 14px', cursor: 'pointer',
                background: selectedIds.includes(c.userId) ? '#f0f0ff' : i % 2 === 0 ? 'white' : '#fafafa',
                borderBottom: i < candidates.length - 1 ? '1px solid #f0f0f0' : 'none',
              }}
            >
              <input
                type="checkbox"
                checked={selectedIds.includes(c.userId)}
                onChange={() => toggleCandidate(c.userId)}
                style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#667eea' }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>{c.fullName}</div>
                <div style={{ color: '#777', fontSize: '12px' }}>{c.email} — Applied for: {c.jobTitle}</div>
              </div>
              <span style={{
                background: c.status === 'shortlisted' ? '#fff3e0' : c.status === 'selected' ? '#e8f5e9' : '#e3f2fd',
                color:      c.status === 'shortlisted' ? '#e65100' : c.status === 'selected' ? '#1b5e20' : '#1565c0',
                padding: '2px 8px', borderRadius: '8px', fontSize: '11px', fontWeight: '600', textTransform: 'capitalize',
              }}>
                {c.status}
              </span>
            </label>
          ))}
        </div>
      )}

      {/* ── SECTION 5: Preview ── */}
      {(company.companyName || notifTitle) && (
        <>
          <SectionTitle>Preview</SectionTitle>
          <div style={{ background: '#f8f9ff', border: '1px solid #e8eaf0', borderRadius: '12px', padding: '18px 20px', marginBottom: '8px' }}>
            {notifTitle && (
              <div style={{ fontWeight: '800', color: '#1a1a2e', fontSize: '15px', marginBottom: '10px' }}>
                {notifTitle}
              </div>
            )}
            <div style={{ fontSize: '13px', color: '#444', lineHeight: '1.8', whiteSpace: 'pre-line' }}>
              {notifMessage.trim() ? `${notifMessage.trim()}\n\n--- Company Details ---\n` : ''}
              {buildMessage() || <span style={{ color: '#bbb' }}>Fill in company details above to see preview...</span>}
            </div>
          </div>
        </>
      )}

      {/* ── Submit ── */}
      <div style={{ marginTop: '28px' }}>
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%', padding: '14px',
            background: loading ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white', border: 'none', borderRadius: '10px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: '800', fontSize: '16px',
            boxShadow: loading ? 'none' : '0 4px 16px rgba(102,126,234,0.4)',
          }}
        >
          {loading
            ? 'Sending...'
            : `Send Company Notification to ${selectedIds.length || 0} Candidate${selectedIds.length !== 1 ? 's' : ''}`}
        </button>
        <p style={{ textAlign: 'center', color: '#999', fontSize: '12px', marginTop: '10px' }}>
          Candidates will receive this notification in their dashboard with all company details included.
        </p>
      </div>
    </form>
  );
};

export default SendCompanyNotification;
