import { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { formatDate } from '../../utils/helpers';

const STATUS_STYLES = {
  pending:  { bg: '#fff3e0', color: '#e65100', border: '#ffcc02' },
  approved: { bg: '#e8f5e9', color: '#1b5e20', border: '#a5d6a7' },
  rejected: { bg: '#ffebee', color: '#b71c1c', border: '#ef9a9a' },
};

const DetailRow = ({ label, value, isLink }) => {
  if (!value) return null;
  return (
    <div style={{ marginBottom: '10px' }}>
      <div style={{ fontSize: '11px', color: '#999', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '3px' }}>{label}</div>
      <div style={{ fontWeight: '600', fontSize: '13px', color: '#1a1a2e' }}>
        {isLink
          ? <a href={value} target="_blank" rel="noopener noreferrer" style={{ color: '#667eea', textDecoration: 'none' }}>{value}</a>
          : value}
      </div>
    </div>
  );
};

const CompanyRequests = () => {
  const [requests,      setRequests]      = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [statusFilter,  setStatusFilter]  = useState('pending');
  const [error,         setError]         = useState('');
  const [success,       setSuccess]       = useState('');
  const [reviewing,     setReviewing]     = useState(null);
  const [note,          setNote]          = useState('');
  const [submitting,    setSubmitting]    = useState(false);
  const [expandedId,    setExpandedId]    = useState(null);

  useEffect(() => { fetchRequests(); }, [statusFilter]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axiosInstance.get(`/drive-requests/all?status=${statusFilter}`);
      setRequests(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch requests');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (requestId, status) => {
    try {
      setSubmitting(true);
      setError('');
      await axiosInstance.put(`/drive-requests/${requestId}`, { status, coordinatorNote: note });
      setSuccess(
        status === 'approved'
          ? 'Request approved! Placement drive created and recruiter notified by email.'
          : 'Request rejected. Recruiter has been notified by email.'
      );
      setReviewing(null);
      setNote('');
      fetchRequests();
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${status} request`);
    } finally {
      setSubmitting(false);
    }
  };

  const counts = { pending: 0, approved: 0, rejected: 0 };

  return (
    <div>
      {error   && <div style={{ background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', fontWeight: '600' }}>{error}</div>}
      {success && (
        <div style={{ background: '#e8f5e9', color: '#1b5e20', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '16px' }}>✅</span> {success}
        </div>
      )}

      {/* ── Filter Tabs ── */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {['pending', 'approved', 'rejected'].map(s => {
          const ss = STATUS_STYLES[s];
          return (
            <button key={s} onClick={() => setStatusFilter(s)} style={{
              padding: '9px 22px', borderRadius: '20px', cursor: 'pointer',
              fontWeight: '700', fontSize: '13px', textTransform: 'capitalize',
              background: statusFilter === s ? ss.bg : '#f5f5f5',
              color:      statusFilter === s ? ss.color : '#666',
              border:     statusFilter === s ? `2px solid ${ss.border}` : '2px solid transparent',
              transition: 'all 0.2s',
            }}>
              {s}
            </button>
          );
        })}
        <button onClick={fetchRequests} style={{ marginLeft: 'auto', padding: '9px 18px', borderRadius: '20px', border: '1px solid #e1e4e8', background: 'white', color: '#667eea', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>
          Refresh
        </button>
      </div>

      {/* ── Content ── */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#999' }}>
          <div style={{ fontSize: '24px', marginBottom: '12px' }}>⏳</div>
          <p>Loading requests...</p>
        </div>
      ) : requests.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#999', background: '#f8f9ff', borderRadius: '12px', border: '1px dashed #e1e4e8' }}>
          <div style={{ fontSize: '32px', marginBottom: '12px' }}>📋</div>
          <p style={{ fontSize: '16px', fontWeight: '600', marginBottom: '6px' }}>No {statusFilter} requests found.</p>
          <p style={{ fontSize: '14px', color: '#666', marginBottom: '16px', lineHeight: '1.6' }}>
            {statusFilter === 'pending'
              ? 'When a recruiter sends a Company Drive Request from their dashboard, it will appear here for your review.'
              : `No ${statusFilter} requests yet.`}
          </p>
          {statusFilter === 'pending' && (
            <div style={{ background: '#e8f4fd', border: '1px solid #90caf9', borderRadius: '10px', padding: '14px 20px', maxWidth: '420px', margin: '0 auto', textAlign: 'left' }}>
              <p style={{ fontWeight: '700', color: '#1565c0', fontSize: '13px', marginBottom: '8px' }}>How it works:</p>
              <ol style={{ margin: 0, paddingLeft: '18px', color: '#555', fontSize: '13px', lineHeight: '1.8' }}>
                <li>Recruiter fills Company Drive Request form in their dashboard</li>
                <li>Request appears here with all company details</li>
                <li>You review and click Approve or Reject</li>
                <li>On approval, a Placement Drive is created automatically</li>
                <li>Recruiter is notified by email</li>
              </ol>
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {requests.map(req => {
            const ss         = STATUS_STYLES[req.status] || { bg: '#f5f5f5', color: '#333', border: '#e1e4e8' };
            const isExpanded = expandedId === req._id;
            const isReviewing = reviewing === req._id;

            return (
              <div key={req._id} style={{
                background: 'white',
                border: `1px solid ${req.status === 'pending' ? '#ffcc02' : ss.border}`,
                borderRadius: '14px',
                overflow: 'hidden',
                boxShadow: req.status === 'pending' ? '0 2px 12px rgba(255,193,7,0.15)' : '0 2px 8px rgba(0,0,0,0.04)',
              }}>

                {/* ── Card Header ── */}
                <div style={{ padding: '20px 22px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>

                    {/* Left: Company info */}
                    <div style={{ flex: 1, minWidth: '200px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
                        <div style={{ fontWeight: '800', color: '#1a1a2e', fontSize: '18px' }}>{req.companyName}</div>
                        <span style={{
                          background: ss.bg, color: ss.color,
                          padding: '3px 12px', borderRadius: '10px',
                          fontSize: '12px', fontWeight: '700', textTransform: 'capitalize',
                        }}>
                          {req.status}
                        </span>
                        {req.status === 'pending' && (
                          <span style={{ background: '#fff3e0', color: '#e65100', padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: '700' }}>
                            Awaiting Review
                          </span>
                        )}
                      </div>

                      {/* Key details row */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '8px' }}>
                        <div>
                          <span style={{ fontSize: '11px', color: '#999', fontWeight: '600', textTransform: 'uppercase' }}>Job Title</span>
                          <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>{req.jobTitle}</div>
                        </div>
                        <div>
                          <span style={{ fontSize: '11px', color: '#999', fontWeight: '600', textTransform: 'uppercase' }}>Vacancies</span>
                          <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>{req.numberOfVacancies}</div>
                        </div>
                        {req.salaryPackage && (
                          <div>
                            <span style={{ fontSize: '11px', color: '#999', fontWeight: '600', textTransform: 'uppercase' }}>Package</span>
                            <div style={{ fontWeight: '700', color: '#28a745', fontSize: '14px' }}>{req.salaryPackage}</div>
                          </div>
                        )}
                        <div>
                          <span style={{ fontSize: '11px', color: '#999', fontWeight: '600', textTransform: 'uppercase' }}>Proposed Date</span>
                          <div style={{ fontWeight: '700', color: '#1565c0', fontSize: '14px' }}>{formatDate(req.proposedDate)}</div>
                        </div>
                      </div>

                      {/* Recruiter info */}
                      <div style={{ fontSize: '12px', color: '#777', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <span>From: <strong style={{ color: '#444' }}>{req.recruiterId?.fullName || 'Recruiter'}</strong></span>
                        <span>Email: <strong style={{ color: '#444' }}>{req.recruiterId?.email || 'N/A'}</strong></span>
                        <span>Sent: <strong style={{ color: '#444' }}>{formatDate(req.createdAt)}</strong></span>
                        {req.reviewedAt && <span>Reviewed: <strong style={{ color: '#444' }}>{formatDate(req.reviewedAt)}</strong></span>}
                      </div>
                    </div>

                    {/* Right: Action buttons */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                      <button
                        onClick={() => { setExpandedId(isExpanded ? null : req._id); }}
                        style={{ background: '#f0f0ff', color: '#667eea', border: '1px solid #c5cae9', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}
                      >
                        {isExpanded ? 'Hide Details' : 'View Details'}
                      </button>
                      {req.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleReview(req._id, 'approved')}
                            disabled={submitting}
                            style={{ background: '#e8f5e9', color: '#1b5e20', border: '1px solid #a5d6a7', padding: '8px 16px', borderRadius: '8px', cursor: submitting ? 'not-allowed' : 'pointer', fontSize: '13px', fontWeight: '700' }}
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => { setReviewing(isReviewing ? null : req._id); setNote(''); }}
                            style={{ background: '#ffebee', color: '#c62828', border: '1px solid #ef9a9a', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '700' }}
                          >
                            {isReviewing ? 'Cancel' : 'Reject'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* ── Reject Form ── */}
                {isReviewing && req.status === 'pending' && (
                  <div style={{ borderTop: '1px solid #ffe082', padding: '18px 22px', background: '#fffde7' }}>
                    <div style={{ fontWeight: '700', color: '#e65100', fontSize: '14px', marginBottom: '10px' }}>
                      Reject Request — Add a note for the recruiter
                    </div>
                    <textarea
                      value={note}
                      onChange={e => setNote(e.target.value)}
                      rows="3"
                      placeholder="Explain why the request is being rejected (optional but recommended)..."
                      style={{ width: '100%', border: '2px solid #ffe082', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', outline: 'none', resize: 'vertical', marginBottom: '12px', fontFamily: 'inherit' }}
                    />
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        onClick={() => handleReview(req._id, 'rejected')}
                        disabled={submitting}
                        style={{ background: '#dc3545', color: 'white', border: 'none', padding: '10px 28px', borderRadius: '8px', cursor: submitting ? 'not-allowed' : 'pointer', fontWeight: '700', fontSize: '14px' }}
                      >
                        {submitting ? 'Processing...' : 'Confirm Reject'}
                      </button>
                      <button
                        onClick={() => { setReviewing(null); setNote(''); }}
                        style={{ background: '#f5f5f5', color: '#333', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* ── Approve with note form (triggered by Review button) ── */}
                {/* Removed — approve is now a direct button, reject opens the form */}

                {/* ── Expanded Details ── */}
                {isExpanded && (
                  <div style={{ borderTop: '1px solid #e8eaf0', padding: '20px 22px', background: '#f8f9ff' }}>
                    <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px', marginBottom: '16px', paddingBottom: '8px', borderBottom: '2px solid #e8eaf0' }}>
                      Full Company & Drive Details
                    </div>

                    {/* Company details grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0 24px', marginBottom: '16px' }}>
                      <DetailRow label="Company Name"     value={req.companyName} />
                      <DetailRow label="Industry Type"    value={req.industryType} />
                      <DetailRow label="Company Email"    value={req.companyEmail} />
                      <DetailRow label="Company Website"  value={req.companyWebsite} isLink />
                      <DetailRow label="Job Title"        value={req.jobTitle} />
                      <DetailRow label="Vacancies"        value={req.numberOfVacancies?.toString()} />
                      <DetailRow label="Salary Package"   value={req.salaryPackage} />
                      <DetailRow label="Minimum CGPA"     value={req.minimumCgpa ? `${req.minimumCgpa}` : null} />
                      <DetailRow label="Proposed Date"    value={formatDate(req.proposedDate)} />
                      <DetailRow label="Venue"            value={req.venue} />
                      <DetailRow label="Selection Process" value={req.selectionProcess} />
                    </div>

                    {/* Eligible Branches */}
                    {req.eligibleBranches?.length > 0 && (
                      <div style={{ marginBottom: '14px' }}>
                        <div style={{ fontSize: '11px', color: '#999', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>Eligible Branches</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {req.eligibleBranches.map((b, i) => (
                            <span key={i} style={{ background: '#e3f2fd', color: '#1565c0', border: '1px solid #90caf9', padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>{b}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Required Skills */}
                    {req.requiredSkills?.length > 0 && (
                      <div style={{ marginBottom: '14px' }}>
                        <div style={{ fontSize: '11px', color: '#999', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>Required Skills</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {req.requiredSkills.map((s, i) => (
                            <span key={i} style={{ background: '#f0f0ff', color: '#667eea', border: '1px solid #c5cae9', padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>{s}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Job Description */}
                    {req.jobDescription && (
                      <div style={{ marginBottom: '14px' }}>
                        <div style={{ fontSize: '11px', color: '#999', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>Job Description</div>
                        <div style={{ color: '#444', fontSize: '13px', lineHeight: '1.7', background: 'white', padding: '12px 14px', borderRadius: '8px', border: '1px solid #e8eaf0' }}>
                          {req.jobDescription}
                        </div>
                      </div>
                    )}

                    {/* Coordinator Note (if reviewed) */}
                    {req.coordinatorNote && (
                      <div style={{ background: req.status === 'approved' ? '#e8f5e9' : '#fff3e0', padding: '12px 16px', borderRadius: '8px', fontSize: '13px', color: req.status === 'approved' ? '#1b5e20' : '#e65100', border: `1px solid ${req.status === 'approved' ? '#a5d6a7' : '#ffe082'}` }}>
                        <strong>Coordinator Note:</strong> {req.coordinatorNote}
                      </div>
                    )}

                    {/* Placement Drive created */}
                    {req.status === 'approved' && req.placementDriveId && (
                      <div style={{ marginTop: '12px', background: '#e8f5e9', padding: '12px 16px', borderRadius: '8px', fontSize: '13px', color: '#1b5e20', fontWeight: '700', border: '1px solid #a5d6a7' }}>
                        Placement drive created successfully and recruiter notified via email.
                      </div>
                    )}

                    {/* Approve with note option for pending */}
                    {req.status === 'pending' && !isReviewing && (
                      <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e8eaf0' }}>
                        <div style={{ fontWeight: '600', color: '#555', fontSize: '13px', marginBottom: '8px' }}>Approve with a note (optional):</div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <textarea
                            value={reviewing === req._id + '_approve' ? note : ''}
                            onChange={e => { setReviewing(req._id + '_approve'); setNote(e.target.value); }}
                            rows="2"
                            placeholder="Add an optional note for the recruiter before approving..."
                            style={{ flex: 1, border: '2px solid #e1e4e8', borderRadius: '8px', padding: '8px 12px', fontSize: '13px', outline: 'none', resize: 'vertical', fontFamily: 'inherit' }}
                          />
                          <button
                            onClick={() => handleReview(req._id, 'approved')}
                            disabled={submitting}
                            style={{ background: '#28a745', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: submitting ? 'not-allowed' : 'pointer', fontWeight: '700', fontSize: '13px', whiteSpace: 'nowrap' }}
                          >
                            {submitting ? '...' : 'Approve & Create Drive'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CompanyRequests;
