import { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';

const SendNotification = ({ isOpen, onClose, onSuccess, inline = false }) => {
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const [success,     setSuccess]     = useState('');
  const [candidates,  setCandidates]  = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectAll,   setSelectAll]   = useState(false);
  const [formData, setFormData] = useState({
    companyName: '',
    title:       '',
    message:     '',
    type:        'application',
  });

  useEffect(() => {
    if (isOpen || inline) fetchCandidates();
  }, [isOpen, inline]);

  const fetchCandidates = async () => {
    try {
      const jobsRes = await axiosInstance.get('/jobs/recruiter/jobs');
      const jobs    = jobsRes.data.data || [];
      const all     = [];
      await Promise.allSettled(
        jobs.slice(0, 20).map(async (job) => {
          try {
            const appRes = await axiosInstance.get(`/applications/job/${job._id}`);
            const apps   = appRes.data.data || [];
            apps.forEach(app => {
              if (app.applicantId && !all.find(c => c.userId === (app.applicantId._id || app.applicantId))) {
                all.push({
                  userId:   app.applicantId._id || app.applicantId,
                  fullName: app.applicantId.fullName || 'Candidate',
                  email:    app.applicantId.email    || '',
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
    }
  };

  const toggleCandidate = (userId) => {
    setSelectedIds(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedIds([]);
      setSelectAll(false);
    } else {
      setSelectedIds(candidates.map(c => c.userId));
      setSelectAll(true);
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedIds.length === 0) { setError('Please select at least one candidate.'); return; }
    if (!formData.title.trim())   { setError('Title is required.'); return; }
    if (!formData.message.trim()) { setError('Message is required.'); return; }

    // Build the final message — prepend company name if provided
    const finalMessage = formData.companyName.trim()
      ? `[${formData.companyName.trim()}] ${formData.message.trim()}`
      : formData.message.trim();

    try {
      setLoading(true);
      setError('');
      await Promise.allSettled(
        selectedIds.map(userId =>
          axiosInstance.post('/recruiter/notification', {
            userId,
            title:   formData.title,
            message: finalMessage,
            type:    formData.type,
          })
        )
      );
      setSuccess(`Notification sent to ${selectedIds.length} candidate${selectedIds.length > 1 ? 's' : ''}!`);
      setFormData({ companyName: '', title: '', message: '', type: 'application' });
      setSelectedIds([]);
      setSelectAll(false);
      setTimeout(() => { setSuccess(''); onSuccess?.(); }, 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send notification');
    } finally {
      setLoading(false);
    }
  };

  const inp = {
    width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px',
    padding: '10px 14px', fontSize: '14px', outline: 'none', fontFamily: 'inherit',
  };
  const lbl = { display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '14px', color: '#333' };

  const content = (
    <div>
      <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '20px', color: '#1a1a2e' }}>
        Send Notification to Candidates
      </h2>

      {error   && <div style={{ background: '#ffebee', color: '#c62828', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>{error}</div>}
      {success && <div style={{ background: '#e8f5e9', color: '#1b5e20', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', fontWeight: '600' }}>✅ {success}</div>}

      <form onSubmit={handleSubmit}>

        {/* ── Company Name ── */}
        <div style={{ marginBottom: '16px', background: '#f0f4ff', border: '1px solid #c5cae9', borderRadius: '10px', padding: '14px 16px' }}>
          <label style={lbl}>Company Name <span style={{ color: '#999', fontWeight: '400', fontSize: '12px' }}>(optional — shown in notification)</span></label>
          <input
            type="text"
            name="companyName"
            value={formData.companyName}
            onChange={handleChange}
            placeholder="e.g., TCS, Infosys, Wipro"
            style={inp}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = '#e1e4e8'}
          />
          <p style={{ margin: '6px 0 0', fontSize: '12px', color: '#667eea' }}>
            If filled, the company name will be prefixed to your message: <em>[Company Name] Your message...</em>
          </p>
        </div>

        {/* ── Candidate Selection ── */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label style={lbl}>
              Select Candidates * <span style={{ color: '#667eea', fontWeight: '700' }}>({selectedIds.length} selected)</span>
            </label>
            <button type="button" onClick={toggleSelectAll} style={{
              background: 'none', border: '1px solid #667eea', color: '#667eea',
              padding: '4px 12px', borderRadius: '6px', cursor: 'pointer',
              fontSize: '12px', fontWeight: '600',
            }}>
              {selectAll ? 'Deselect All' : 'Select All'}
            </button>
          </div>

          {candidates.length === 0 ? (
            <div style={{ background: '#f8f9ff', border: '1px solid #e8eaf0', borderRadius: '8px', padding: '16px', color: '#999', fontSize: '13px', textAlign: 'center' }}>
              No candidates found. Candidates appear here once they apply for your jobs.
            </div>
          ) : (
            <div style={{ border: '2px solid #e1e4e8', borderRadius: '8px', maxHeight: '200px', overflowY: 'auto' }}>
              {candidates.map((c, i) => (
                <label key={c.userId} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '10px 14px', cursor: 'pointer',
                  background: selectedIds.includes(c.userId) ? '#f0f0ff' : i % 2 === 0 ? 'white' : '#fafafa',
                  borderBottom: i < candidates.length - 1 ? '1px solid #f0f0f0' : 'none',
                }}>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(c.userId)}
                    onChange={() => toggleCandidate(c.userId)}
                    style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#667eea' }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600', color: '#1a1a2e', fontSize: '14px' }}>{c.fullName}</div>
                    <div style={{ color: '#666', fontSize: '12px' }}>{c.email} — {c.jobTitle}</div>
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
        </div>

        {/* ── Notification Type ── */}
        <div style={{ marginBottom: '14px' }}>
          <label style={lbl}>Type *</label>
          <select name="type" value={formData.type} onChange={handleChange} style={inp}>
            <option value="application">Application Update</option>
            <option value="interview">Interview</option>
            <option value="announcement">Announcement</option>
          </select>
        </div>

        {/* ── Title ── */}
        <div style={{ marginBottom: '14px' }}>
          <label style={lbl}>Title *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., Interview Scheduled, Application Update"
            style={inp}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = '#e1e4e8'}
          />
        </div>

        {/* ── Message ── */}
        <div style={{ marginBottom: '20px' }}>
          <label style={lbl}>Message *</label>
          <textarea
            name="message"
            value={formData.message}
            onChange={handleChange}
            placeholder="Write your notification message here..."
            rows="4"
            style={{ ...inp, resize: 'vertical' }}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e => e.target.style.borderColor = '#e1e4e8'}
          />
        </div>

        {/* ── Preview ── */}
        {(formData.companyName.trim() || formData.title.trim() || formData.message.trim()) && (
          <div style={{ background: '#f8f9ff', border: '1px solid #e8eaf0', borderRadius: '10px', padding: '14px 16px', marginBottom: '20px' }}>
            <div style={{ fontSize: '11px', color: '#999', fontWeight: '700', textTransform: 'uppercase', marginBottom: '8px' }}>Preview</div>
            {formData.title && <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px', marginBottom: '4px' }}>{formData.title}</div>}
            {(formData.companyName || formData.message) && (
              <div style={{ color: '#444', fontSize: '13px', lineHeight: '1.6' }}>
                {formData.companyName.trim() ? `[${formData.companyName.trim()}] ` : ''}{formData.message}
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px' }}>
          {!inline && (
            <button type="button" onClick={onClose} style={{
              flex: 1, padding: '12px', background: '#e1e4e8', color: '#333',
              border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600',
            }}>
              Cancel
            </button>
          )}
          <button type="submit" disabled={loading} style={{
            flex: 2, padding: '12px',
            background: loading ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white', border: 'none', borderRadius: '8px',
            cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '700', fontSize: '15px',
          }}>
            {loading ? 'Sending...' : `Send to ${selectedIds.length || 0} Candidate${selectedIds.length !== 1 ? 's' : ''}`}
          </button>
        </div>
      </form>
    </div>
  );

  if (inline) return content;
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.6)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px',
    }} onClick={onClose}>
      <div style={{
        background: 'white', borderRadius: '16px', padding: '32px',
        maxWidth: '560px', width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        maxHeight: '90vh', overflowY: 'auto',
      }} onClick={e => e.stopPropagation()}>
        {content}
      </div>
    </div>
  );
};

export default SendNotification;
