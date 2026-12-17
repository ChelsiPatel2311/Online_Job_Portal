import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { formatDate } from '../../utils/helpers';

const ManageRecruiters = () => {
  const [recruiters, setRecruiters] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [success,    setSuccess]    = useState('');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    // Small delay to ensure token is ready after login redirect
    const timer = setTimeout(() => fetchRecruiters(), 400);
    return () => clearTimeout(timer);
  }, []);

  const fetchRecruiters = async () => {
    try {
      setLoading(true);
      const res  = await axiosInstance.get('/admin/recruiters/list');
      const data = res.data.data;
      setRecruiters(data?.recruiters || data || []);
    } catch { setError('Failed to fetch recruiters'); }
    finally   { setLoading(false); }
  };

  const verifyRecruiter = async (recruiterId) => {
    try {
      await axiosInstance.put(`/admin/recruiters/${recruiterId}/verify`);
      setSuccess('Recruiter verified successfully!');
      fetchRecruiters();
      setTimeout(() => setSuccess(''), 3000);
    } catch { setError('Failed to verify recruiter'); }
  };

  const removeRecruiter = async (userId) => {
    if (!window.confirm('Remove this recruiter permanently?')) return;
    try {
      await axiosInstance.delete(`/admin/${userId}`);
      setSuccess('Recruiter removed successfully!');
      fetchRecruiters();
      setTimeout(() => setSuccess(''), 3000);
    } catch { setError('Failed to remove recruiter'); }
  };

  const getVerificationBadge = (status) => {
    const styles = {
      verified: { bg: '#e8f5e9', color: '#1b5e20' },
      pending:  { bg: '#fff3e0', color: '#e65100' },
      rejected: { bg: '#ffebee', color: '#b71c1c' },
    };
    const s = styles[status] || { bg: '#f5f5f5', color: '#333' };
    return (
      <span style={{ ...s, padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600', textTransform: 'capitalize' }}>
        {status}
      </span>
    );
  };

  return (
    <div>
      {error   && <div style={{ background: '#ffebee', color: '#c62828', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>{error}</div>}
      {success && <div style={{ background: '#e8f5e9', color: '#1b5e20', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', fontWeight: '600' }}>✅ {success}</div>}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>Loading recruiters...</div>
      ) : recruiters.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>No recruiters found</div>
      ) : (
        <>
          <p style={{ color: '#666', fontSize: '14px', marginBottom: '16px' }}>
            Total: <strong>{recruiters.length}</strong> recruiter{recruiters.length !== 1 ? 's' : ''}
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                  {['Company', 'Contact Person', 'Email', 'Mobile', 'Industry', 'Jobs Posted', 'Verification', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', color: 'white', textAlign: 'left', fontSize: '13px', fontWeight: '600', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recruiters.map((r, i) => (
                  <React.Fragment key={r._id}>
                    <tr style={{ background: i % 2 === 0 ? 'white' : '#fafafa' }}>
                      <td style={{ padding: '12px 16px', fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>{r.companyName}</td>
                      <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>{r.fullName}</td>
                      <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>{r.email}</td>
                      <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>{r.mobileNumber}</td>
                      <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>{r.industryType || 'N/A'}</td>
                      <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>{r.totalJobsPosted || 0}</td>
                      <td style={{ padding: '12px 16px' }}>{getVerificationBadge(r.verificationStatus)}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          <button
                            onClick={() => setExpandedId(expandedId === r._id ? null : r._id)}
                            style={{ background: '#f0f0ff', color: '#667eea', border: 'none', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                          >
                            {expandedId === r._id ? 'Hide' : 'Details'}
                          </button>
                          {r.verificationStatus === 'pending' && (
                            <button
                              onClick={() => verifyRecruiter(r._id)}
                              style={{ background: '#e8f5e9', color: '#1b5e20', border: 'none', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                            >
                              Verify
                            </button>
                          )}
                          <button
                            onClick={() => removeRecruiter(r.userId?._id || r.userId)}
                            style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                    {expandedId === r._id && (
                      <tr>
                        <td colSpan="8" style={{ padding: 0 }}>
                          <div style={{ background: '#f8f9ff', padding: '16px 20px', borderBottom: '1px solid #e8eaf0' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                              {[
                                { label: 'Company Email',    value: r.companyEmail },
                                { label: 'Company Website',  value: r.companyWebsite },
                                { label: 'Designation',      value: r.designation },
                                { label: 'Company Address',  value: r.companyAddress },
                                { label: 'Head Office',      value: r.headOfficeLocation },
                                { label: 'Founded Year',     value: r.foundedYear },
                                { label: 'Employee Count',   value: r.employeeCount },
                                { label: 'CEO Name',         value: r.ceoName },
                              ].map(f => (
                                <div key={f.label}>
                                  <div style={{ fontSize: '11px', color: '#999', marginBottom: '3px', fontWeight: '600', textTransform: 'uppercase' }}>{f.label}</div>
                                  <div style={{ fontWeight: '600', fontSize: '13px', color: '#1a1a2e' }}>
                                    {f.label === 'Company Website' && f.value ? (
                                      <a href={f.value} target="_blank" rel="noopener noreferrer" style={{ color: '#667eea' }}>{f.value}</a>
                                    ) : f.value || 'N/A'}
                                  </div>
                                </div>
                              ))}
                            </div>
                            {r.companyDescription && (
                              <div style={{ marginTop: '12px' }}>
                                <div style={{ fontSize: '11px', color: '#999', marginBottom: '4px', fontWeight: '600', textTransform: 'uppercase' }}>Company Description</div>
                                <div style={{ color: '#444', fontSize: '13px', lineHeight: '1.6' }}>{r.companyDescription}</div>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default ManageRecruiters;
