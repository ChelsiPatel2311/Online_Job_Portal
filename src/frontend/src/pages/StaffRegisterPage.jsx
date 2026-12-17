import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../hooks/useAuth';

// ── Role configuration ────────────────────────────────────────────────────────
const ROLE_CONFIG = {
 recruiter: {
 label: 'Recruiter',
 color: '#1565c0',
 bg: '#e3f2fd',
 border: '#90caf9',
 icon: '',
 dashboard: '/recruiter-dashboard',
 fields: [
 { name: 'companyName', label: 'Company Name', placeholder: 'e.g., TCS, Infosys, Google', required: true },
 { name: 'designation', label: 'Designation', placeholder: 'e.g., HR Manager, Talent Acquisition', required: true },
 { name: 'companyEmail', label: 'Company Email', placeholder: 'hr@company.com', required: true, type: 'email' },
 { name: 'mobileNumber', label: 'Mobile Number', placeholder: '10-digit mobile number', required: true, type: 'tel' },
 { name: 'industryType', label: 'Industry Type', placeholder: 'e.g., IT, Finance, Healthcare', required: false },
 { name: 'companyWebsite',label: 'Company Website',placeholder: 'https://company.com', required: false, type: 'url' },
 ],
 },
 coordinator: {
 label: 'Campus Coordinator',
 color: '#2e7d32',
 bg: '#e8f5e9',
 border: '#a5d6a7',
 icon: '',
 dashboard: '/coordinator-dashboard',
 fields: [
 { name: 'collegeName', label: 'College / University', placeholder: 'e.g., SRIMCA, Uka Tarsadia University', required: true },
 { name: 'designation', label: 'Designation', placeholder: 'e.g., Placement Officer, TPO', required: true },
 { name: 'department', label: 'Department', placeholder: 'e.g., Computer Science, IT', required: true },
 { name: 'mobileNumber', label: 'Mobile Number', placeholder: '10-digit mobile number', required: true, type: 'tel' },
 ],
 },
};

const StaffRegisterPage = () => {
 const navigate = useNavigate();
 const { login } = useAuth();
 const [searchParams] = useSearchParams();

 const roleId = searchParams.get('role') || 'recruiter';
 const roleConfig = ROLE_CONFIG[roleId] || ROLE_CONFIG.recruiter;

 // ── Form state ────────────────────────────────────────────────────────────────
 const [form, setForm] = useState({
 fullName: '', email: '', password: '', confirmPassword: '',
 // Recruiter fields
 companyName: '', companyEmail: '', designation: '',
 mobileNumber: '', industryType: '', companyWebsite: '',
 // Coordinator fields
 collegeName: '', department: '',
 });

 const [showPassword, setShowPassword] = useState(false);
 const [showConfirmPassword, setShowConfirmPassword] = useState(false);
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState('');

 // ── OTP state ─────────────────────────────────────────────────────────────────
 const [step, setStep] = useState('register');
 const [otp, setOtp] = useState('');
 const [otpLoading, setOtpLoading] = useState(false);
 const [otpError, setOtpError] = useState('');
 const [otpSuccess, setOtpSuccess] = useState('');

 const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

 // ── Validate ──────────────────────────────────────────────────────────────────
 const validate = () => {
 if (!form.fullName.trim() || form.fullName.trim().length < 3)
 return 'Full name must be at least 3 characters';
 if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
 return 'Enter a valid email address';
 if (!form.password || form.password.length < 8)
 return 'Password must be at least 8 characters';
 if (!/(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&#])/.test(form.password))
 return 'Password must have uppercase, lowercase, number and special character (@$!%*?&#)';
 if (form.password !== form.confirmPassword)
 return 'Passwords do not match';
 for (const field of roleConfig.fields) {
 if (field.required && !form[field.name]?.trim())
 return `${field.label} is required`;
 }
 return null;
 };

 // ── Step 1: Register ──────────────────────────────────────────────────────────
 const handleRegister = async (e) => {
 e.preventDefault();
 const validationError = validate();
 if (validationError) { setError(validationError); return; }

 try {
 setLoading(true);
 setError('');
 const response = await axiosInstance.post('/auth/register', {
 fullName: form.fullName.trim(),
 email: form.email.trim().toLowerCase(),
 password: form.password,
 role: roleId,
 });
 setStep('otp');
 } catch (err) {
 setError(err.response?.data?.message || 'Registration failed. Please try again.');
 } finally {
 setLoading(false);
 }
 };

 // ── Step 2: Verify OTP → auto-login → save profile ───────────────────────────
 const handleVerifyOtp = async () => {
 if (otp.length !== 6) { setOtpError('Please enter all 6 digits'); return; }
 try {
 setOtpLoading(true);
 setOtpError('');

 // 1. Verify OTP
 await axiosInstance.post('/auth/verify-otp', {
 email: form.email.trim().toLowerCase(),
 otp,
 });

 setOtpSuccess('Email verified! Saving your profile...');
 setStep('saving');

 // 2. Auto-login to get token
 const loginRes = await axiosInstance.post('/auth/login', {
 email: form.email.trim().toLowerCase(),
 password: form.password,
 });
 const { token, user } = loginRes.data.data;

 // Store token immediately so next API calls use it
 localStorage.setItem('token', token);
 localStorage.setItem('user', JSON.stringify(user));
 // Also set directly on axios instance for this session
 axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;

 // 3. Save role-specific profile
 if (roleId === 'recruiter') {
 await axiosInstance.post('/recruiter/profile', {
 fullName: form.fullName.trim(),
 email: form.email.trim().toLowerCase(),
 mobileNumber: form.mobileNumber.trim(),
 companyName: form.companyName.trim(),
 companyEmail: form.companyEmail.trim(),
 designation: form.designation.trim(),
 industryType: form.industryType?.trim() || '',
 companyWebsite: form.companyWebsite?.trim() || '',
 });
 } else if (roleId === 'coordinator') {
 await axiosInstance.post('/coordinator/profile', {
 fullName: form.fullName.trim(),
 contactNumber: form.mobileNumber.trim(),
 designation: form.designation.trim(),
 department: form.department?.trim() || '',
 collegeName: form.collegeName?.trim() || '',
 });
 }

 // 4. Set auth context and redirect
 login(token, user);
 setOtpSuccess('Profile saved! Redirecting to dashboard...');
 setTimeout(() => navigate(roleConfig.dashboard), 1500);
 } catch (err) {
 const msg = err.response?.data?.message || 'Verification failed. Please try again.';
 setOtpError(msg);
 setStep('otp');
 } finally {
 setOtpLoading(false);
 }
 };

 const inputStyle = {
 width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px',
 padding: '11px 14px', fontSize: '14px', outline: 'none', fontFamily: 'inherit',
 };
 const labelStyle = {
 display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '13px', color: '#333',
 };

 // ── OTP / Saving Screen ───────────────────────────────────────────────────────
 if (step === 'otp' || step === 'saving') {
 return (
 <div style={{
 minHeight: '100vh',
 background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
 display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
 }}>
 <div style={{
 background: 'white', borderRadius: '20px', padding: '40px',
 maxWidth: '440px', width: '100%',
 boxShadow: '0 25px 60px rgba(0,0,0,0.4)', textAlign: 'center',
 }}>
 <div style={{ fontSize: '56px', marginBottom: '12px' }}>
 {step === 'saving' ? '' : ''}
 </div>
 <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>
 {step === 'saving' ? 'Setting Up Your Account...' : 'Verify Your Email'}
 </h2>
 <p style={{ color: '#666', fontSize: '14px', marginBottom: '20px' }}>
 {step === 'saving'
 ? 'Please wait while we save your profile.'
 : <>OTP sent to <strong style={{ color: roleConfig.color }}>{form.email}</strong></>
 }
 </p>

 {/* Success */}
 {otpSuccess && (
 <div style={{
 background: '#e8f5e9', color: '#1b5e20', padding: '12px',
 borderRadius: '8px', marginBottom: '16px', fontWeight: '700', fontSize: '14px',
 }}>
 {otpSuccess}
 </div>
 )}

 {/* Error */}
 {otpError && (
 <div style={{
 background: '#ffebee', color: '#c62828', padding: '10px',
 borderRadius: '8px', marginBottom: '16px', fontSize: '13px',
 }}>
 {otpError}
 </div>
 )}

 {/* OTP input */}
 {step === 'otp' && (
 <>
 <input
 type="text"
 value={otp}
 onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
 placeholder="Enter 6-digit OTP"
 maxLength={6}
 style={{
 width: '100%', border: '2px solid #e1e4e8', borderRadius: '10px',
 padding: '14px', fontSize: '24px', fontWeight: '800',
 textAlign: 'center', letterSpacing: '10px', outline: 'none', marginBottom: '16px',
 }}
 />
 <button
 onClick={handleVerifyOtp}
 disabled={otpLoading || otp.length !== 6}
 style={{
 width: '100%', padding: '14px',
 background: (otpLoading || otp.length !== 6) ? '#ccc' : roleConfig.color,
 color: 'white', border: 'none', borderRadius: '10px',
 fontWeight: '700', fontSize: '16px',
 cursor: (otpLoading || otp.length !== 6) ? 'not-allowed' : 'pointer',
 marginBottom: '12px',
 }}
 >
 {otpLoading ? (
 <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
 <span style={{
 width: '16px', height: '16px', border: '2px solid white',
 borderTopColor: 'transparent', borderRadius: '50%',
 animation: 'spin 0.8s linear infinite', display: 'inline-block',
 }} />
 Verifying & Saving...
 </span>
 ) : 'Verify & Complete Registration'}
 </button>
 <button
 onClick={() => { setStep('register'); setOtp(''); setOtpError(''); }}
 style={{ background: 'none', border: 'none', color: '#999', cursor: 'pointer', fontSize: '13px' }}
 >
 ← Back to Registration
 </button>
 </>
 )}

 {/* Saving spinner */}
 {step === 'saving' && !otpSuccess.includes('Redirecting') && (
 <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
 <div style={{
 width: '40px', height: '40px', border: `4px solid ${roleConfig.color}30`,
 borderTopColor: roleConfig.color, borderRadius: '50%',
 animation: 'spin 0.8s linear infinite',
 }} />
 </div>
 )}
 </div>
 </div>
 );
 }

 // ── Registration Form ─────────────────────────────────────────────────────────
 return (
 <div style={{
 minHeight: '100vh',
 background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
 display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
 }}>
 <div style={{ width: '100%', maxWidth: '600px' }}>

 {/* Header */}
 <div style={{ textAlign: 'center', marginBottom: '24px' }}>
 <h1 style={{ color: 'white', fontSize: '26px', fontWeight: '800', marginBottom: '6px' }}>
 {roleConfig.icon} {roleConfig.label} Registration
 </h1>
 <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '14px' }}>
 Create your {roleConfig.label} account to get started
 </p>
 </div>

 {/* Card */}
 <div style={{
 background: 'white', borderRadius: '20px', padding: '32px',
 boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
 }}>
 {/* Role badge */}
 <div style={{
 background: roleConfig.bg, border: `1px solid ${roleConfig.border}`,
 borderRadius: '10px', padding: '10px 16px', marginBottom: '24px',
 display: 'flex', alignItems: 'center', gap: '10px',
 }}>
 <span style={{ fontSize: '20px' }}>{roleConfig.icon}</span>
 <span style={{ fontWeight: '700', color: roleConfig.color, fontSize: '14px' }}>
 Registering as {roleConfig.label}
 </span>
 </div>

 {/* Error */}
 {error && (
 <div style={{
 background: '#ffebee', border: '1px solid #ff4444', color: '#c62828',
 padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px',
 }}>
 {error}
 </div>
 )}

 <form onSubmit={handleRegister} noValidate>

 {/* ── Account Info ── */}
 <div style={{
 fontSize: '13px', fontWeight: '700', color: '#667eea',
 marginBottom: '12px', paddingBottom: '6px', borderBottom: '2px solid #f0f0f0',
 }}>
 Account Information
 </div>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
 <div>
 <label style={labelStyle}>Full Name *</label>
 <input type="text" value={form.fullName} onChange={(e) => set('fullName', e.target.value)}
 placeholder="Your full name" style={inputStyle}
 onFocus={(e) => e.target.style.borderColor = roleConfig.color}
 onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
 </div>
 <div>
 <label style={labelStyle}>Email Address *</label>
 <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)}
 placeholder="your@email.com" style={inputStyle}
 onFocus={(e) => e.target.style.borderColor = roleConfig.color}
 onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
 </div>
 <div>
 <label style={labelStyle}>Password *</label>
 <div style={{ position: 'relative' }}>
 <input type={showPassword ? 'text' : 'password'} value={form.password}
 onChange={(e) => set('password', e.target.value)}
 placeholder="Min 8 chars" style={{ ...inputStyle, paddingRight: '44px' }}
 onFocus={(e) => e.target.style.borderColor = roleConfig.color}
 onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
 <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
 position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
 background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px',
 }}>{showPassword ? '' : ''}</button>
 </div>
 </div>
 <div>
 <label style={labelStyle}>Confirm Password *</label>
 <div style={{ position: 'relative' }}>
 <input type={showConfirmPassword ? 'text' : 'password'} value={form.confirmPassword}
 onChange={(e) => set('confirmPassword', e.target.value)}
 placeholder="Re-enter password" style={{ ...inputStyle, paddingRight: '44px' }}
 onFocus={(e) => e.target.style.borderColor = roleConfig.color}
 onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
 <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} style={{
 position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
 background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px',
 }}>{showConfirmPassword ? '' : ''}</button>
 </div>
 </div>
 </div>
 <div style={{ color: '#999', fontSize: '11px', marginBottom: '24px', marginTop: '-12px' }}>
 Password: min 8 chars, uppercase, lowercase, number, special char (@$!%*?&#)
 </div>

 {/* ── Role-specific fields ── */}
 <div style={{
 fontSize: '13px', fontWeight: '700', color: roleConfig.color,
 marginBottom: '12px', paddingBottom: '6px', borderBottom: '2px solid #f0f0f0',
 }}>
 {roleConfig.label} Information
 </div>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
 {roleConfig.fields.map((field) => (
 <div key={field.name}>
 <label style={labelStyle}>
 {field.label}{field.required && ' *'}
 </label>
 <input
 type={field.type || 'text'}
 value={form[field.name]}
 onChange={(e) => set(field.name, e.target.value)}
 placeholder={field.placeholder}
 style={inputStyle}
 onFocus={(e) => e.target.style.borderColor = roleConfig.color}
 onBlur={(e) => e.target.style.borderColor = '#e1e4e8'}
 />
 </div>
 ))}
 </div>

 {/* Submit */}
 <button type="submit" disabled={loading} style={{
 width: '100%', padding: '14px',
 background: loading ? '#ccc' : roleConfig.color,
 color: 'white', border: 'none', borderRadius: '10px',
 fontWeight: '700', fontSize: '16px',
 cursor: loading ? 'not-allowed' : 'pointer',
 }}>
 {loading ? (
 <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
 <span style={{
 width: '16px', height: '16px', border: '2px solid white',
 borderTopColor: 'transparent', borderRadius: '50%',
 animation: 'spin 0.8s linear infinite', display: 'inline-block',
 }} />
 Registering...
 </span>
 ) : `Register as ${roleConfig.label}`}
 </button>
 </form>

 {/* Login link */}
 <div style={{ marginTop: '20px', textAlign: 'center', borderTop: '1px solid #f0f0f0', paddingTop: '20px' }}>
 <p style={{ color: '#666', fontSize: '13px', marginBottom: '8px' }}>Already have an account?</p>
 <Link to="/staff-login" style={{ color: roleConfig.color, fontWeight: '700', fontSize: '14px' }}>
 Login as {roleConfig.label} →
 </Link>
 </div>
 </div>

 <div style={{ textAlign: 'center', marginTop: '20px' }}>
 <Link to="/" style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>← Back to Home</Link>
 </div>
 </div>
 </div>
 );
};

export default StaffRegisterPage;
