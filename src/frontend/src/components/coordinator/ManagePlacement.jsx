import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { formatDate } from '../../utils/helpers';

const ManagePlacement = () => {
 const [drives, setDrives] = useState([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState('');
 const [successMsg, setSuccessMsg] = useState('');
 const [expandedId, setExpandedId] = useState(null);

 useEffect(() => {
 fetchDrives();
 }, []);

 const fetchDrives = async () => {
 try {
 setLoading(true);
 const res = await axiosInstance.get('/coordinator/placement-drives');
 setDrives(res.data.data || []);
 } catch (err) {
 setError('Failed to fetch placement drives');
 } finally {
 setLoading(false);
 }
 };

 const updateDriveStatus = async (driveId, status) => {
 try {
 await axiosInstance.put(`/coordinator/placement-drive/${driveId}`, { status });
 setSuccessMsg(`Drive status updated to ${status}!`);
 fetchDrives();
 setTimeout(() => setSuccessMsg(''), 3000);
 } catch (err) {
 setError('Failed to update drive status');
 }
 };

 const getStatusBadge = (status) => {
 const styles = {
 upcoming: { bg: '#fff3e0', color: '#e65100' },
 ongoing: { bg: '#e3f2fd', color: '#1565c0' },
 completed: { bg: '#e8f5e9', color: '#1b5e20' },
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

 {loading ? (
 <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>Loading placement drives...</div>
 ) : drives.length === 0 ? (
 <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
 <div style={{ fontSize: '40px', marginBottom: '12px' }}></div>
 <p>No placement drives yet. Create your first drive!</p>
 </div>
 ) : (
 <div>
 {drives.map((drive) => (
 <div
 key={drive._id}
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
 background: expandedId === drive._id ? '#f8f9ff' : 'white',
 }}
 onClick={() => setExpandedId(expandedId === drive._id ? null : drive._id)}
 >
 <div style={{ flex: 1 }}>
 <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
 <span style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '16px' }}>{drive.companyName}</span>
 {getStatusBadge(drive.status)}
 </div>
 <div style={{ fontSize: '13px', color: '#666' }}>
 {formatDate(drive.driveDate)}
 {' · '} {drive.venue}
 {' · '} {drive.numberOfVacancies} vacancies
 </div>
 </div>
 <span style={{ color: '#999', fontSize: '18px', marginLeft: '12px' }}>
 {expandedId === drive._id ? '▲' : '▼'}
 </span>
 </div>

 {expandedId === drive._id && (
 <div style={{ padding: '16px 20px', borderTop: '1px solid #e8eaf0', background: '#fafafa' }}>
 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
 <div>
 <div style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>Eligible Branches</div>
 <div style={{ fontWeight: '600', fontSize: '14px' }}>
 {drive.eligibleBranches?.join(', ') || 'All Branches'}
 </div>
 </div>
 <div>
 <div style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>Minimum CGPA</div>
 <div style={{ fontWeight: '600', fontSize: '14px' }}>
 {drive.minimumCriteria?.cgpa || 'No minimum'}
 </div>
 </div>
 <div>
 <div style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>Application Deadline</div>
 <div style={{ fontWeight: '600', fontSize: '14px' }}>
 {formatDate(drive.applicationDeadline)}
 </div>
 </div>
 <div>
 <div style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>Selection Process</div>
 <div style={{ fontWeight: '600', fontSize: '14px' }}>
 {drive.selectionProcess || 'N/A'}
 </div>
 </div>
 </div>

 {drive.minimumCriteria?.skills?.length > 0 && (
 <div style={{ marginBottom: '16px' }}>
 <div style={{ fontSize: '12px', color: '#999', marginBottom: '8px' }}>Required Skills</div>
 <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
 {drive.minimumCriteria.skills.map((skill, i) => (
 <span key={i} style={{ background: '#f0f0ff', color: '#667eea', padding: '3px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: '500' }}>
 {skill}
 </span>
 ))}
 </div>
 </div>
 )}

 <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
 {drive.status === 'upcoming' && (
 <button
 onClick={() => updateDriveStatus(drive._id, 'ongoing')}
 style={{
 background: '#e3f2fd',
 color: '#1565c0',
 border: 'none',
 padding: '7px 16px',
 borderRadius: '6px',
 cursor: 'pointer',
 fontSize: '13px',
 fontWeight: '600',
 }}
 >
 Start Drive
 </button>
 )}
 {drive.status === 'ongoing' && (
 <button
 onClick={() => updateDriveStatus(drive._id, 'completed')}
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
 Mark Completed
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

export default ManagePlacement;
