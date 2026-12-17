import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { formatDate } from '../../utils/helpers';

const Complaints = () => {
 const [complaints, setComplaints] = useState([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState('');
 const [successMsg, setSuccessMsg] = useState('');
 const [expandedId, setExpandedId] = useState(null);
 const [statusFilter, setStatusFilter] = useState('');
 const [adminNote, setAdminNote] = useState('');
 const [updatingId, setUpdatingId] = useState(null);

 useEffect(() => {
 fetchComplaints();
 }, [statusFilter]);

 const fetchComplaints = async () => {
 try {
 setLoading(true);
 const params = {};
 if (statusFilter) params.status = statusFilter;
 const res = await axiosInstance.get('/complaints', { params });
 const data = res.data.data;
 setComplaints(data?.complaints || data || []);
 } catch (err) {
 setError('Failed to fetch complaints');
 } finally {
 setLoading(false);
 }
 };

 const updateStatus = async (complaintId, status) => {
 try {
 setUpdatingId(complaintId);
 await axiosInstance.put(`/complaints/${complaintId}`, { status, adminNote });
 setSuccessMsg('Complaint status updated!');
 setAdminNote('');
 setExpandedId(null);
 fetchComplaints();
 setTimeout(() => setSuccessMsg(''), 3000);
 } catch (err) {
 setError('Failed to update complaint');
 } finally {
 setUpdatingId(null);
 }
 };

 const getStatusBadge = (status) => {
 const styles = {
 open: { bg: '#ffebee', color: '#b71c1c' },
 'in-progress': { bg: '#fff3e0', color: '#e65100' },
 resolved: { bg: '#e8f5e9', color: '#1b5e20' },
 closed: { bg: '#f5f5f5', color: '#666' },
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
 {error && (
 <div style={{ background: '#ffebee', color: '#c62828', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
 {error}
 </div>
 )}
 {successMsg && (
 <div style={{ background: '#e8f5e9', color: '#1b5e20', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
 {successMsg}
 </div>
 )}

 {/* Filter */}
 <div style={{ marginBottom: '20px' }}>
 <select
 value={statusFilter}
 onChange={(e) => setStatusFilter(e.target.value)}
 style={{ border: '2px solid #e1e4e8', borderRadius: '8px', padding: '8px 14px', fontSize: '14px', outline: 'none' }}
 >
 <option value="">All Status</option>
 <option value="open">Open</option>
 <option value="in-progress">In Progress</option>
 <option value="resolved">Resolved</option>
 <option value="closed">Closed</option>
 </select>
 </div>

 {loading ? (
 <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>Loading complaints...</div>
 ) : complaints.length === 0 ? (
 <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>No complaints found</div>
 ) : (
 <div>
 {complaints.map((complaint, i) => (
 <div
 key={complaint._id}
 style={{
 background: 'white',
 border: '1px solid #e8eaf0',
 borderRadius: '12px',
 marginBottom: '12px',
 overflow: 'hidden',
 }}
 >
 <div
 style={{
 padding: '16px 20px',
 display: 'flex',
 justifyContent: 'space-between',
 alignItems: 'center',
 cursor: 'pointer',
 background: expandedId === complaint._id ? '#f8f9ff' : 'white',
 }}
 onClick={() => setExpandedId(expandedId === complaint._id ? null : complaint._id)}
 >
 <div style={{ flex: 1 }}>
 <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
 <span style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '15px' }}>{complaint.title}</span>
 {getStatusBadge(complaint.status)}
 </div>
 <div style={{ fontSize: '13px', color: '#666' }}>
 By: <strong>{complaint.userId?.fullName || 'Unknown'}</strong>
 {' · '}Category: {complaint.category}
 {' · '}{formatDate(complaint.createdAt)}
 </div>
 </div>
 <span style={{ color: '#999', fontSize: '18px', marginLeft: '12px' }}>
 {expandedId === complaint._id ? '▲' : '▼'}
 </span>
 </div>

 {expandedId === complaint._id && (
 <div style={{ padding: '16px 20px', borderTop: '1px solid #e8eaf0', background: '#fafafa' }}>
 <p style={{ color: '#444', lineHeight: '1.6', marginBottom: '16px', fontSize: '14px' }}>
 {complaint.description}
 </p>
 {complaint.adminNote && (
 <div style={{ background: '#e3f2fd', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', color: '#1565c0' }}>
 <strong>Admin Note:</strong> {complaint.adminNote}
 </div>
 )}
 <div className="form-group" style={{ marginBottom: '12px' }}>
 <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '13px' }}>
 Admin Note (Optional)
 </label>
 <textarea
 value={adminNote}
 onChange={(e) => setAdminNote(e.target.value)}
 placeholder="Add a note for the user..."
 rows="2"
 style={{
 width: '100%',
 border: '2px solid #e1e4e8',
 borderRadius: '8px',
 padding: '8px 12px',
 fontSize: '13px',
 outline: 'none',
 resize: 'vertical',
 }}
 />
 </div>
 <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
 {complaint.status !== 'in-progress' && (
 <button
 onClick={() => updateStatus(complaint._id, 'in-progress')}
 disabled={updatingId === complaint._id}
 style={{
 background: '#fff3e0',
 color: '#e65100',
 border: 'none',
 padding: '7px 16px',
 borderRadius: '6px',
 cursor: 'pointer',
 fontSize: '13px',
 fontWeight: '600',
 }}
 >
 Mark In Progress
 </button>
 )}
 {complaint.status !== 'resolved' && (
 <button
 onClick={() => updateStatus(complaint._id, 'resolved')}
 disabled={updatingId === complaint._id}
 style={{
 background: '#e8f5e9',
 color: '#1b5e20',
 border: 'none',
 padding: '7px 16px',
 borderRadius: '6px',
 cursor: 'pointer',
 fontSize: '13px',
 fontWeight: '600',
 }}
 >
 Mark Resolved
 </button>
 )}
 {complaint.status !== 'closed' && (
 <button
 onClick={() => updateStatus(complaint._id, 'closed')}
 disabled={updatingId === complaint._id}
 style={{
 background: '#f5f5f5',
 color: '#666',
 border: 'none',
 padding: '7px 16px',
 borderRadius: '6px',
 cursor: 'pointer',
 fontSize: '13px',
 fontWeight: '600',
 }}
 >
 Close
 </button>
 )}
 </div>
 </div>
 )}
 </div>
 ))}
 </div>
 )}
 </div>
 );
};

export default Complaints;
