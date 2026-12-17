import React, { useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { formatDate } from '../../utils/helpers';

const ManageUsers = () => {
  const [users,      setUsers]      = useState([]);
  const [loaded,     setLoaded]     = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');
  const [success,    setSuccess]    = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page,       setPage]       = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchUsers = async (role = roleFilter, pg = page) => {
    try {
      setLoading(true);
      setError('');
      const params = { page: pg, limit: 15 };
      if (role) params.role = role;
      const res  = await axiosInstance.get('/admin', { params });
      const data = res.data.data;
      setUsers(data?.users || data || []);
      setPagination(data?.pagination || {});
      setLoaded(true);
    } catch {
      setError('Failed to fetch users. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleDisplay = () => {
    setPage(1);
    fetchUsers(roleFilter, 1);
  };

  const updateUserStatus = async (userId, isActive) => {
    try {
      await axiosInstance.put(`/admin/${userId}/status`, { isActive });
      setSuccess(`User ${isActive ? 'activated' : 'blocked'} successfully!`);
      fetchUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch { setError('Failed to update user status'); }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Delete this user permanently?')) return;
    try {
      await axiosInstance.delete(`/admin/${userId}`);
      setSuccess('User deleted successfully!');
      fetchUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch { setError('Failed to delete user'); }
  };

  const getRoleBadge = (role) => {
    const colors = {
      student:     { bg: '#e3f2fd', color: '#1565c0' },
      jobseeker:   { bg: '#f3e5f5', color: '#6a1b9a' },
      recruiter:   { bg: '#e8f5e9', color: '#1b5e20' },
      coordinator: { bg: '#fff3e0', color: '#e65100' },
      admin:       { bg: '#ffebee', color: '#b71c1c' },
    };
    const s = colors[role] || { bg: '#f5f5f5', color: '#333' };
    return (
      <span style={{ ...s, padding: '4px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: '600', textTransform: 'capitalize' }}>
        {role}
      </span>
    );
  };

  return (
    <div>
      {error   && <div style={{ background: '#ffebee', color: '#c62828', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>{error}</div>}
      {success && <div style={{ background: '#e8f5e9', color: '#1b5e20', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', fontWeight: '600' }}>✅ {success}</div>}

      {/* Filter + Display button */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          style={{ border: '2px solid #e1e4e8', borderRadius: '8px', padding: '9px 14px', fontSize: '14px', outline: 'none' }}
        >
          <option value="">All Roles</option>
          <option value="student">Student</option>
          <option value="jobseeker">Job Seeker</option>
          <option value="recruiter">Recruiter</option>
          <option value="coordinator">Coordinator</option>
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
          {loading ? 'Loading...' : 'Display Users'}
        </button>

        {loaded && (
          <span style={{ color: '#666', fontSize: '14px' }}>
            {pagination.total ? `${pagination.total} users found` : `${users.length} users`}
          </span>
        )}
      </div>

      {/* Initial state */}
      {!loaded && !loading && (
        <div style={{ textAlign: 'center', padding: '60px', color: '#999', background: '#f8f9ff', borderRadius: '12px', border: '1px dashed #e1e4e8' }}>
          <p style={{ fontSize: '16px', marginBottom: '8px' }}>Select a role filter and click <strong>Display Users</strong></p>
          <p style={{ fontSize: '13px' }}>All registered users will be shown here.</p>
        </div>
      )}

      {loading && <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>Loading users...</div>}

      {loaded && !loading && users.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>No users found for the selected filter.</div>
      )}

      {loaded && !loading && users.length > 0 && (
        <>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                  {['Name', 'Email', 'Role', 'Status', 'Verified', 'Registered', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', color: 'white', textAlign: 'left', fontSize: '13px', fontWeight: '600', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((user, i) => (
                  <tr key={user.id || user._id} style={{ background: i % 2 === 0 ? 'white' : '#fafafa' }}>
                    <td style={{ padding: '12px 16px', fontWeight: '600', color: '#1a1a2e', fontSize: '14px' }}>{user.fullName}</td>
                    <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>{user.email}</td>
                    <td style={{ padding: '12px 16px' }}>{getRoleBadge(user.role)}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        background: user.isActive ? '#e8f5e9' : '#ffebee',
                        color: user.isActive ? '#1b5e20' : '#b71c1c',
                        padding: '4px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: '600',
                      }}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: user.isVerified ? '#1b5e20' : '#b71c1c', fontWeight: '700', fontSize: '13px' }}>
                      {user.isVerified ? 'Yes' : 'No'}
                    </td>
                    <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>
                      {user.createdAt ? formatDate(user.createdAt) : 'N/A'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          onClick={() => updateUserStatus(user.id || user._id, !user.isActive)}
                          style={{
                            background: user.isActive ? '#ffebee' : '#e8f5e9',
                            color: user.isActive ? '#c62828' : '#1b5e20',
                            border: 'none', padding: '5px 12px', borderRadius: '6px',
                            cursor: 'pointer', fontSize: '12px', fontWeight: '600',
                          }}
                        >
                          {user.isActive ? 'Block' : 'Activate'}
                        </button>
                        <button
                          onClick={() => deleteUser(user.id || user._id)}
                          style={{
                            background: '#ffebee', color: '#c62828', border: 'none',
                            padding: '5px 12px', borderRadius: '6px', cursor: 'pointer',
                            fontSize: '12px', fontWeight: '600',
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '20px' }}>
              <button onClick={() => { const p = Math.max(1, page - 1); setPage(p); fetchUsers(roleFilter, p); }}
                disabled={page === 1}
                style={{ padding: '8px 16px', border: '1px solid #e1e4e8', borderRadius: '6px', cursor: page === 1 ? 'not-allowed' : 'pointer', background: page === 1 ? '#f5f5f5' : 'white' }}>
                ← Prev
              </button>
              <span style={{ padding: '8px 16px', color: '#666', fontSize: '14px' }}>Page {page} of {pagination.pages}</span>
              <button onClick={() => { const p = Math.min(pagination.pages, page + 1); setPage(p); fetchUsers(roleFilter, p); }}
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

export default ManageUsers;
