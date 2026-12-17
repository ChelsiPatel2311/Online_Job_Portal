import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';

const RecruiterProfileForm = () => {
 const [loading, setLoading] = useState(false);
 const [fetching, setFetching] = useState(true);
 const [error, setError] = useState('');
 const [success, setSuccess] = useState('');

 const [form, setForm] = useState({
 fullName: '',
 email: '',
 mobileNumber: '',
 gender: '',
 address: '',
 companyName: '',
 companyEmail: '',
 companyWebsite: '',
 companyAddress: '',
 designation: '',
 industryType: '',
 companyDescription: '',
 foundedYear: '',
 headOfficeLocation: '',
 ceoName: '',
 companyContactNumber:'',
 employeeCount: '',
 linkedinUrl: '',
 twitterUrl: '',
 facebookUrl: '',
 });

 useEffect(() => {
 fetchProfile();
 }, []);

 const fetchProfile = async () => {
 try {
 setFetching(true);
 const res = await axiosInstance.get('/recruiter/profile');
 const p = res.data.data;
 if (p) {
 setForm({
 fullName: p.fullName || '',
 email: p.email || '',
 mobileNumber: p.mobileNumber || '',
 gender: p.gender || '',
 address: p.address || '',
 companyName: p.companyName || '',
 companyEmail: p.companyEmail || '',
 companyWebsite: p.companyWebsite || '',
 companyAddress: p.companyAddress || '',
 designation: p.designation || '',
 industryType: p.industryType || '',
 companyDescription: p.companyDescription || '',
 foundedYear: p.foundedYear || '',
 headOfficeLocation: p.headOfficeLocation || '',
 ceoName: p.ceoName || '',
 companyContactNumber: p.companyContactNumber || '',
 employeeCount: p.employeeCount || '',
 linkedinUrl: p.socialMediaLinks?.linkedin || '',
 twitterUrl: p.socialMediaLinks?.twitter || '',
 facebookUrl: p.socialMediaLinks?.facebook || '',
 });
 }
 } catch { /* profile not created yet */ }
 finally { setFetching(false); }
 };

 const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

 const handleSubmit = async (e) => {
 e.preventDefault();
 setError('');
 setSuccess('');

 if (!form.fullName.trim()) { setError('Full name is required.'); return; }
 if (!form.email.trim()) { setError('Email is required.'); return; }
 if (!form.mobileNumber.trim()){ setError('Mobile number is required.'); return; }
 if (!form.companyName.trim()) { setError('Company name is required.'); return; }
 if (!form.companyEmail.trim()){ setError('Company email is required.'); return; }
 if (!form.designation.trim()) { setError('Designation is required.'); return; }

 try {
 setLoading(true);
 await axiosInstance.post('/recruiter/profile', {
 fullName: form.fullName,
 email: form.email,
 mobileNumber: form.mobileNumber,
 gender: form.gender,
 address: form.address,
 companyName: form.companyName,
 companyEmail: form.companyEmail,
 companyWebsite: form.companyWebsite,
 companyAddress: form.companyAddress,
 designation: form.designation,
 industryType: form.industryType,
 companyDescription: form.companyDescription,
 foundedYear: form.foundedYear ? parseInt(form.foundedYear) : undefined,
 headOfficeLocation: form.headOfficeLocation,
 ceoName: form.ceoName,
 companyContactNumber: form.companyContactNumber,
 employeeCount: form.employeeCount ? parseInt(form.employeeCount) : undefined,
 socialMediaLinks: {
 linkedin: form.linkedinUrl,
 twitter: form.twitterUrl,
 facebook: form.facebookUrl,
 },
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
 const sectionTitle = (title) => (
 <h3 style={{
 fontSize: '15px', fontWeight: '700', color: '#667eea',
 marginBottom: '16px', marginTop: '24px',
 paddingBottom: '8px', borderBottom: '2px solid #e8eaf0',
 }}>
 {title}
 </h3>
 );

 if (fetching) return <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>Loading profile...</div>;

 return (
 <form onSubmit={handleSubmit}>
 {error && <div style={{ background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>{error}</div>}
 {success && <div style={{ background: '#e8f5e9', color: '#1b5e20', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: '600' }}> {success}</div>}

 {/* Personal Info */}
 {sectionTitle('Personal Information')}
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
 <div><label style={labelStyle}>Full Name *</label>
 <input type="text" value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Your full name" style={inputStyle} /></div>
 <div><label style={labelStyle}>Email *</label>
 <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="your@email.com" style={inputStyle} /></div>
 <div><label style={labelStyle}>Mobile Number *</label>
 <input type="tel" value={form.mobileNumber} onChange={(e) => set('mobileNumber', e.target.value)} placeholder="10-digit number" style={inputStyle} /></div>
 <div><label style={labelStyle}>Gender</label>
 <select value={form.gender} onChange={(e) => set('gender', e.target.value)} style={inputStyle}>
 <option value="">Select Gender</option>
 <option value="Male">Male</option>
 <option value="Female">Female</option>
 <option value="Other">Other</option>
 </select></div>
 <div style={{ gridColumn: '1 / -1' }}><label style={labelStyle}>Address</label>
 <input type="text" value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Your address" style={inputStyle} /></div>
 </div>

 {/* Company Info */}
 {sectionTitle('Company Information')}
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
 <div><label style={labelStyle}>Company Name *</label>
 <input type="text" value={form.companyName} onChange={(e) => set('companyName', e.target.value)} placeholder="Company name" style={inputStyle} /></div>
 <div><label style={labelStyle}>Company Email *</label>
 <input type="email" value={form.companyEmail} onChange={(e) => set('companyEmail', e.target.value)} placeholder="hr@company.com" style={inputStyle} /></div>
 <div><label style={labelStyle}>Designation *</label>
 <input type="text" value={form.designation} onChange={(e) => set('designation', e.target.value)} placeholder="e.g., HR Manager" style={inputStyle} /></div>
 <div><label style={labelStyle}>Industry Type</label>
 <input type="text" value={form.industryType} onChange={(e) => set('industryType', e.target.value)} placeholder="e.g., IT, Finance, Healthcare" style={inputStyle} /></div>
 <div><label style={labelStyle}>Company Website</label>
 <input type="url" value={form.companyWebsite} onChange={(e) => set('companyWebsite', e.target.value)} placeholder="https://company.com" style={inputStyle} /></div>
 <div><label style={labelStyle}>Company Contact Number</label>
 <input type="tel" value={form.companyContactNumber} onChange={(e) => set('companyContactNumber', e.target.value)} placeholder="Company phone" style={inputStyle} /></div>
 <div><label style={labelStyle}>Founded Year</label>
 <input type="number" value={form.foundedYear} onChange={(e) => set('foundedYear', e.target.value)} placeholder="e.g., 2005" style={inputStyle} /></div>
 <div><label style={labelStyle}>Employee Count</label>
 <input type="number" value={form.employeeCount} onChange={(e) => set('employeeCount', e.target.value)} placeholder="e.g., 500" style={inputStyle} /></div>
 <div><label style={labelStyle}>CEO Name</label>
 <input type="text" value={form.ceoName} onChange={(e) => set('ceoName', e.target.value)} placeholder="CEO full name" style={inputStyle} /></div>
 <div><label style={labelStyle}>Head Office Location</label>
 <input type="text" value={form.headOfficeLocation} onChange={(e) => set('headOfficeLocation', e.target.value)} placeholder="City, Country" style={inputStyle} /></div>
 <div style={{ gridColumn: '1 / -1' }}><label style={labelStyle}>Company Address</label>
 <input type="text" value={form.companyAddress} onChange={(e) => set('companyAddress', e.target.value)} placeholder="Full company address" style={inputStyle} /></div>
 <div style={{ gridColumn: '1 / -1' }}><label style={labelStyle}>Company Description</label>
 <textarea value={form.companyDescription} onChange={(e) => set('companyDescription', e.target.value)}
 placeholder="Brief description of your company" rows="3"
 style={{ ...inputStyle, resize: 'vertical' }} /></div>
 </div>

 {/* Social Media */}
 {sectionTitle('Social Media Links (Optional)')}
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
 <div><label style={labelStyle}>LinkedIn</label>
 <input type="url" value={form.linkedinUrl} onChange={(e) => set('linkedinUrl', e.target.value)} placeholder="https://linkedin.com/company/..." style={inputStyle} /></div>
 <div><label style={labelStyle}>Twitter</label>
 <input type="url" value={form.twitterUrl} onChange={(e) => set('twitterUrl', e.target.value)} placeholder="https://twitter.com/..." style={inputStyle} /></div>
 <div><label style={labelStyle}>Facebook</label>
 <input type="url" value={form.facebookUrl} onChange={(e) => set('facebookUrl', e.target.value)} placeholder="https://facebook.com/..." style={inputStyle} /></div>
 </div>

 <button type="submit" disabled={loading} style={{
 background: loading ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white', border: 'none', padding: '13px 36px',
 borderRadius: '8px', fontWeight: '700', fontSize: '15px',
 cursor: loading ? 'not-allowed' : 'pointer',
 }}>
 {loading ? 'Saving...' : 'Save Profile'}
 </button>
 </form>
 );
};

export default RecruiterProfileForm;
