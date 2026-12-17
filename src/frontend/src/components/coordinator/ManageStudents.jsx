import React, { useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { getResumeUrl } from '../../utils/helpers';

const ManageStudents = () => {
  const [students,    setStudents]    = useState([]);
  const [loaded,      setLoaded]      = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const [success,     setSuccess]     = useState('');
  const [filters,     setFilters]     = useState({ branch: '', placementStatus: '' });
  const [pagination,  setPagination]  = useState({});
  const [page,        setPage]        = useState(1);
  const [expandedId,  setExpandedId]  = useState(null);

  const fetchStudents = async (f = filters, pg = page) => {
    try {
      setLoading(true);
      setError('');
      const params = { page: pg, limit: 15 };
      if (f.branch)          params.branch          = f.branch;
      if (f.placementStatus) params.placementStatus = f.placementStatus;

      // Try admin endpoint first (returns full StudentProfile with userId populated)
      // Fall back to coordinator endpoint
      let res;
      try {
        res = await axiosInstance.get('/admin/students/list', { params });
      } catch {
        res = await axiosInstance.get('/coordinator/students/list', { params });
      }

      const data = res.data.data;
      setStudents(data?.students || (Array.isArray(data) ? data : []));
      setPagination(data?.pagination || {});
      setLoaded(true);
    } catch {
      setError('Failed to fetch students.');
    } finally {
      setLoading(false);
    }
  };

  const handleDisplay = () => {
    setPage(1);
    fetchStudents(filters, 1);
  };

  const removeStudent = async (userId) => {
    if (!window.confirm('Remove this student from the system?')) return;
    try {
      await axiosInstance.delete(`/admin/${userId}`);
      setSuccess('Student removed successfully!');
      fetchStudents();
      setTimeout(() => setSuccess(''), 3000);
    } catch { setError('Failed to remove student'); }
  };

  const getPlacementBadge = (status) => {
    const styles = {
      placed:       { bg: '#e8f5e9', color: '#1b5e20' },
      unplaced:     { bg: '#ffebee', color: '#b71c1c' },
      'in-process': { bg: '#fff3e0', color: '#e65100' },
    };
    const s = styles[status] || { bg: '#f5f5f5', color: '#333' };
    return (
      <span style={{ ...s, padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600', textTransform: 'capitalize' }}>
        {status || 'unplaced'}
      </span>
    );
  };

  return (
    <div>
      {error   && <div style={{ background: '#ffebee', color: '#c62828', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>{error}</div>}
      {success && <div style={{ background: '#e8f5e9', color: '#1b5e20', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', fontWeight: '600' }}>✅ {success}</div>}

      {/* Filters + Display button */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
        <select
          value={filters.branch}
          onChange={(e) => setFilters({ ...filters, branch: e.target.value })}
          style={{ border: '2px solid #e1e4e8', borderRadius: '8px', padding: '9px 14px', fontSize: '14px', outline: 'none' }}
        >
          <option value="">All Branches</option>
          <option value="CSE">CSE</option>
          <option value="IT">IT</option>
          <option value="ECE">ECE</option>
          <option value="ME">ME</option>
          <option value="CE">CE</option>
          <option value="MCA">MCA</option>
          <option value="MBA">MBA</option>
          <option value="BCA">BCA</option>
          <option value="BSc">BSc</option>
        </select>

        <select
          value={filters.placementStatus}
          onChange={(e) => setFilters({ ...filters, placementStatus: e.target.value })}
          style={{ border: '2px solid #e1e4e8', borderRadius: '8px', padding: '9px 14px', fontSize: '14px', outline: 'none' }}
        >
          <option value="">All Status</option>
          <option value="placed">Placed</option>
          <option value="unplaced">Unplaced</option>
          <option value="in-process">In Process</option>
        </select>

        <button
          onClick={handleDisplay}
          disabled={loading}
          style={{
            background: loading ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white', border: 'none', padding: '9px 24px',
            borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: '700', fontSize: '14px',
          }}
        >
          {loading ? 'Loading...' : 'Display Students'}
        </button>

        {loaded && (
          <span style={{ color: '#666', fontSize: '14px' }}>
            {pagination.total ? `${pagination.total} students` : `${students.length} students`}
          </span>
        )}
      </div>

      {/* Initial state */}
      {!loaded && !loading && (
        <div style={{ textAlign: 'center', padding: '60px', color: '#999', background: '#f8f9ff', borderRadius: '12px', border: '1px dashed #e1e4e8' }}>
          <p style={{ fontSize: '16px', marginBottom: '8px' }}>Select filters and click <strong>Display Students</strong></p>
          <p style={{ fontSize: '13px' }}>All registered students will be shown here.</p>
        </div>
      )}

      {loading && <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>Loading students...</div>}

      {loaded && !loading && students.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>No students found for the selected filters.</div>
      )}

      {loaded && !loading && students.length > 0 && (
        <>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                  {['Student Name', 'Enrollment No', 'Course/Branch', 'Year', 'CGPA', 'Skills', 'Placement Status', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', color: 'white', textAlign: 'left', fontSize: '13px', fontWeight: '600', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((student, i) => (
                  <React.Fragment key={student._id}>
                    <tr style={{ background: i % 2 === 0 ? 'white' : '#fafafa' }}>
                      <td style={{ padding: '12px 16px', fontWeight: '600', color: '#1a1a2e', fontSize: '14px' }}>
                        {student.userId?.fullName || 'N/A'}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>{student.enrollmentNo || 'N/A'}</td>
                      <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>
                        {student.course || 'N/A'} / {student.branch || 'N/A'}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>Year {student.yearOfStudy || 'N/A'}</td>
                      <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>{student.cgpa || 'N/A'}</td>
                      <td style={{ padding: '12px 16px', fontSize: '13px' }}>
                        {student.technicalSkills?.slice(0, 2).join(', ') || 'N/A'}
                        {student.technicalSkills?.length > 2 && ` +${student.technicalSkills.length - 2}`}
                      </td>
                      <td style={{ padding: '12px 16px' }}>{getPlacementBadge(student.placementStatus)}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            onClick={() => setExpandedId(expandedId === student._id ? null : student._id)}
                            style={{ background: '#f0f0ff', color: '#667eea', border: 'none', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                          >
                            {expandedId === student._id ? 'Hide' : 'Details'}
                          </button>
                          <button
                            onClick={() => removeStudent(student.userId?._id || student.userId)}
                            style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                    {expandedId === student._id && (
                      <tr>
                        <td colSpan="8" style={{ padding: 0 }}>
                          <div style={{ background: '#f8f9ff', padding: '16px 20px', borderBottom: '1px solid #e8eaf0' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                              {[
                                { label: 'Email',        value: student.userId?.email },
                                { label: 'Contact',      value: student.contactNumber },
                                { label: 'College',      value: student.collegeName },
                                { label: 'Student ID',   value: student.studentID },
                                { label: 'City',         value: student.city },
                                { label: 'State',        value: student.state },
                              ].map(f => (
                                <div key={f.label}>
                                  <div style={{ fontSize: '11px', color: '#999', marginBottom: '3px', fontWeight: '600', textTransform: 'uppercase' }}>{f.label}</div>
                                  <div style={{ fontWeight: '600', fontSize: '13px', color: '#1a1a2e' }}>{f.value || 'N/A'}</div>
                                </div>
                              ))}
                            </div>
                            {student.technicalSkills?.length > 0 && (
                              <div style={{ marginTop: '12px' }}>
                                <div style={{ fontSize: '11px', color: '#999', marginBottom: '8px', fontWeight: '600', textTransform: 'uppercase' }}>Technical Skills</div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                  {student.technicalSkills.map((s, si) => (
                                    <span key={si} style={{ background: '#f0f0ff', color: '#667eea', padding: '3px 10px', borderRadius: '10px', fontSize: '12px' }}>{s}</span>
                                  ))}
                                </div>
                              </div>
                            )}
                            {student.resumeUrl && (
                              <div style={{ marginTop: '12px' }}>
                                <a href={`http://localhost:5000${student.resumeUrl}`} target="_blank" rel="noopener noreferrer"
                                  style={{ background: '#667eea', color: 'white', padding: '6px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: '600', textDecoration: 'none' }}>
                                  View Resume
                                </a>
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

          {pagination.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '20px' }}>
              <button onClick={() => { const p = Math.max(1, page - 1); setPage(p); fetchStudents(filters, p); }}
                disabled={page === 1}
                style={{ padding: '8px 16px', border: '1px solid #e1e4e8', borderRadius: '6px', cursor: page === 1 ? 'not-allowed' : 'pointer', background: page === 1 ? '#f5f5f5' : 'white' }}>
                ← Prev
              </button>
              <span style={{ padding: '8px 16px', color: '#666', fontSize: '14px' }}>Page {page} of {pagination.pages}</span>
              <button onClick={() => { const p = Math.min(pagination.pages, page + 1); setPage(p); fetchStudents(filters, p); }}
                disabled={page === pagination.pages}
                style={{ padding: '8px 16px', border: '1px solid #e1e4e8', borderRadius: '6px', cursor: page === pagination.pages ? 'not-allowed' : 'pointer', background: page === pagination.pages ? '#f5f5f5' : 'white' }}>
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ManageStudents;
