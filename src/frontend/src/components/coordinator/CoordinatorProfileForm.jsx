import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';

const CoordinatorProfileForm = () => {
 const [loading, setLoading] = useState(false);
 const [fetching, setFetching] = useState(true);
 const [error, setError] = useState('');
 const [success, setSuccess] = useState('');
 const [expertise, setExpertise] = useState([]);
 const [newExpertise, setNewExpertise] = useState('');

 const [form, setForm] = useState({
 fullName: '',
 contactNumber:'',
 designation: '',
 department: '',
 collegeName: '',
 });

 useEffect(() => { fetchProfile(); }, []);

 const fetchProfile = async () => {
 try {
 setFetching(true);
 const res = await axiosInstance.get('/coordinator/profile');
 const p = res.data.data;
 if (p) {
 setForm({
 fullName: p.fullName || '',
 contactNumber: p.contactNumber || '',
 designation: p.designation || '',
 department: p.department || '',
 collegeName: p.collegeName || '',
 });
 setExpertise(p.expertise || []);
 }
 } catch { /* profile not created yet */ }
 finally { setFetching(false); }
 };

 const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

 const addExpertise = () => {
 const val = newExpertise.trim();
 if (val && !expertise.includes(val)) {
 setExpertise([...expertise, val]);
 setNewExpertise('');
 }
 };

 const removeExpertise = (i) => setExpertise(expertise.filter((_, idx) => idx !== i));

 const handleSubmit = async (e) => {
 e.preventDefault();
 setError('');
 setSuccess('');

 if (!form.fullName.trim()) { setError('Full name is required.'); return; }
 if (!form.contactNumber.trim()) { setError('Contact number is required.'); return; }
 if (!form.designation.trim()) { setError('Designation is required.'); return; }

 try {
 setLoading(true);
 await axiosInstance.post('/coordinator/profile', {
 fullName: form.fullName,
 contactNumber: form.contactNumber,
 designation: form.designation,
 department: form.department,
 expertise,
 // collegeName stored as extra info
 college: form.collegeName || undefined,
 });
 setSuccess('Profile saved successfully!');
 setTimeout(() => setSuccess(''), 3000);
 } catch (err) {
 setError(err.response?.data?.message || 'Failed to save profile.');
 } finally {
 setLoading(false);
 }
 };

 const inputStyle = {
 width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px',
 padding: '10px 14px', fontSize: '14px', outline: 'none', fontFamily: 'inherit',
 };
 const labelStyle = {
 display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '13px', color: '#333',
 };

 if (fetching) return <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>Loading profile...</div>;

 return (
 <form onSubmit={handleSubmit}>
 {error && <div style={{ background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>{error}</div>}
 {success && <div style={{ background: '#e8f5e9', color: '#1b5e20', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: '600' }}> {success}</div>}

 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
 <div><label style={labelStyle}>Full Name *</label>
 <input type="text" value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Your full name" style={inputStyle} /></div>
 <div><label style={labelStyle}>Contact Number *</label>
 <input type="tel" value={form.contactNumber} onChange={(e) => set('contactNumber', e.target.value)} placeholder="10-digit mobile number" style={inputStyle} /></div>
 <div><label style={labelStyle}>Designation *</label>
 <input type="text" value={form.designation} onChange={(e) => set('designation', e.target.value)} placeholder="e.g., Placement Officer, TPO" style={inputStyle} /></div>
 <div><label style={labelStyle}>Department</label>
 <input type="text" value={form.department} onChange={(e) => set('department', e.target.value)} placeholder="e.g., Computer Science, IT" style={inputStyle} /></div>
 <div style={{ gridColumn: '1 / -1' }}><label style={labelStyle}>College / University</label>
 <input type="text" value={form.collegeName} onChange={(e) => set('collegeName', e.target.value)} placeholder="e.g., SRIMCA, Uka Tarsadia University" style={inputStyle} /></div>
 </div>

 {/* Expertise Tags */}
 <div style={{ marginBottom: '24px' }}>
 <label style={labelStyle}>Areas of Expertise</label>
 <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
 <input
 type="text"
 value={newExpertise}
 onChange={(e) => setNewExpertise(e.target.value)}
 onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addExpertise(); } }}
 placeholder="e.g., Campus Recruitment, HR"
 style={{ ...inputStyle, flex: 1 }}
 />
 <button type="button" onClick={addExpertise} style={{
 background: '#667eea', color: 'white', border: 'none',
 padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600',
 }}>
 Add
 </button>
 </div>
 {expertise.length > 0 && (
 <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
 {expertise.map((item, i) => (
 <span key={i} style={{
 background: '#e8f5e9', color: '#2e7d32', border: '1px solid #a5d6a7',
 padding: '5px 12px', borderRadius: '16px', fontSize: '13px',
 display: 'flex', alignItems: 'center', gap: '6px',
 }}>
 {item}
 <button type="button" onClick={() => removeExpertise(i)} style={{
 background: 'none', border: 'none', cursor: 'pointer',
 color: '#c62828', fontSize: '16px', lineHeight: 1, padding: 0,
 }}>×</button>
 </span>
 ))}
 </div>
 )}
 </div>

 <button type="submit" disabled={loading} style={{
 background: loading ? '#ccc' : 'linear-gradient(135deg, #2e7d32 0%, #43a047 100%)',
 color: 'white', border: 'none', padding: '13px 36px',
 borderRadius: '8px', fontWeight: '700', fontSize: '15px',
 cursor: loading ? 'not-allowed' : 'pointer',
 }}>
 {loading ? 'Saving...' : 'Save Profile'}
 </button>
 </form>
 );
};

export default CoordinatorProfileForm;
