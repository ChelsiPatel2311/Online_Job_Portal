import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';

const ManageCompanies = () => {
  const [companies,  setCompanies]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [success,    setSuccess]    = useState('');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    // Small delay to ensure token is ready after login redirect
    const timer = setTimeout(() => fetchCompanies(), 400);
    return () => clearTimeout(timer);
  }, []);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const res  = await axiosInstance.get('/admin/recruiters/list');
      const data = res.data.data;
      setCompanies(data?.recruiters || data || []);
    } catch { setError('Failed to fetch companies'); }
    finally   { setLoading(false); }
  };

  const approveCompany = async (recruiterId) => {
    try {
      await axiosInstance.put(`/admin/recruiters/${recruiterId}/verify`);
      setSuccess('Company approved!');
      fetchCompanies();
      setTimeout(() => setSuccess(''), 3000);
    } catch { setError('Failed to approve company'); }
  };

  const blockCompany = async (userId) => {
    if (!window.confirm('Block this company account?')) return;
    try {
      await axiosInstance.put(`/admin/${userId}/status`, { isActive: false });
      setSuccess('Company blocked!');
      fetchCompanies();
      setTimeout(() => setSuccess(''), 3000);
    } catch { setError('Failed to block company'); }
  };

  const removeCompany = async (userId) => {
    if (!window.confirm('Remove this company permanently?')) return;
    try {
      await axiosInstance.delete(`/admin/${userId}`);
      setSuccess('Company removed!');
      fetchCompanies();
      setTimeout(() => setSuccess(''), 3000);
    } catch { setError('Failed to remove company'); }
  };

  const getStatusBadge = (status) => {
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
        <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>Loading companies...</div>
      ) : companies.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>No companies found</div>
      ) : (
        <>
          <p style={{ color: '#666', fontSize: '14px', marginBottom: '16px' }}>
            Total: <strong>{companies.length}</strong> compan{companies.length !== 1 ? 'ies' : 'y'}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {companies.map((c) => (
              <div key={c._id} style={{ background: 'white', border: '1px solid #e8eaf0', borderRadius: '12px', overflow: 'hidden' }}>
                {/* Company header row */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '16px',
                  padding: '16px 20px', flexWrap: 'wrap',
                }}>
                  {/* Company initial avatar */}
                  <div style={{
                    width: '48px', height: '48px', borderRadius: '10px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontWeight: '800', fontSize: '18px', flexShrink: 0,
                  }}>
                    {(c.companyName || 'C')[0].toUpperCase()}
                  </div>

                  {/* Name + industry */}
                  <div style={{ flex: 1, minWidth: '150px' }}>
                    <div style={{ fontWeight: '800', color: '#1a1a2e', fontSize: '16px' }}>{c.companyName}</div>
                    <div style={{ color: '#666', fontSize: '13px' }}>{c.industryType || 'Industry N/A'} · {c.employeeCount ? `${c.employeeCount} employees` : ''}</div>
                  </div>

                  {/* Jobs posted */}
                  <div style={{ textAlign: 'center', minWidth: '80px' }}>
                    <div style={{ fontSize: '22px', fontWeight: '800', color: '#667eea' }}>{c.totalJobsPosted || 0}</div>
                    <div style={{ fontSize: '11px', color: '#999' }}>Jobs Posted</div>
                  </div>

                  {/* Verification status */}
                  <div>{getStatusBadge(c.verificationStatus)}</div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => setExpandedId(expandedId === c._id ? null : c._id)}
                      style={{ background: '#f0f0ff', color: '#667eea', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                    >
                      {expandedId === c._id ? 'Hide' : 'View Details'}
                    </button>
                    {c.verificationStatus === 'pending' && (
                      <button
                        onClick={() => approveCompany(c._id)}
                        style={{ background: '#e8f5e9', color: '#1b5e20', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                      >
                        Approve
                      </button>
                    )}
                    <button
                      onClick={() => blockCompany(c.userId?._id || c.userId)}
                      style={{ background: '#fff3e0', color: '#e65100', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                    >
                      Block
                    </button>
                    <button
                      onClick={() => removeCompany(c.userId?._id || c.userId)}
                      style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                    >
                      Remove
                    </button>
                  </div>
                </div>

                {/* Expanded company details */}
                {expandedId === c._id && (
                  <div style={{ borderTop: '1px solid #e8eaf0', padding: '16px 20px', background: '#f8f9ff' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                      {[
                        { label: 'Contact Person',   value: c.fullName },
                        { label: 'Personal Email',   value: c.email },
                        { label: 'Mobile Number',    value: c.mobileNumber },
                        { label: 'Company Email',    value: c.companyEmail },
                        { label: 'Company Website',  value: c.companyWebsite, isLink: true },
                        { label: 'Company Address',  value: c.companyAddress },
                        { label: 'Head Office',      value: c.headOfficeLocation },
                        { label: 'Founded Year',     value: c.foundedYear },
                        { label: 'CEO Name',         value: c.ceoName },
                        { label: 'Company Contact',  value: c.companyContactNumber },
                        { label: 'Designation',      value: c.designation },
                        { label: 'Employee Count',   value: c.employeeCount },
                      ].map(f => (
                        <div key={f.label}>
                          <div style={{ fontSize: '11px', color: '#999', marginBottom: '3px', fontWeight: '600', textTransform: 'uppercase' }}>{f.label}</div>
                          <div style={{ fontWeight: '600', fontSize: '13px', color: '#1a1a2e' }}>
                            {f.isLink && f.value ? (
                              <a href={f.value} target="_blank" rel="noopener noreferrer" style={{ color: '#667eea' }}>{f.value}</a>
                            ) : f.value || 'N/A'}
                          </div>
                        </div>
                      ))}
                    </div>
                    {c.companyDescription && (
                      <div style={{ marginTop: '14px' }}>
                        <div style={{ fontSize: '11px', color: '#999', marginBottom: '4px', fontWeight: '600', textTransform: 'uppercase' }}>Company Description</div>
                        <div style={{ color: '#444', fontSize: '13px', lineHeight: '1.6' }}>{c.companyDescription}</div>
                      </div>
                    )}
                    {(c.socialMediaLinks?.linkedin || c.socialMediaLinks?.twitter) && (
                      <div style={{ marginTop: '12px', display: 'flex', gap: '10px' }}>
                        {c.socialMediaLinks.linkedin && (
                          <a href={c.socialMediaLinks.linkedin} target="_blank" rel="noopener noreferrer"
                            style={{ background: '#0077b5', color: 'white', padding: '5px 14px', borderRadius: '6px', textDecoration: 'none', fontSize: '12px', fontWeight: '600' }}>
                            LinkedIn
                          </a>
                        )}
                        {c.socialMediaLinks.twitter && (
                          <a href={c.socialMediaLinks.twitter} target="_blank" rel="noopener noreferrer"
                            style={{ background: '#1da1f2', color: 'white', padding: '5px 14px', borderRadius: '6px', textDecoration: 'none', fontSize: '12px', fontWeight: '600' }}>
                            Twitter
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ManageCompanies;
