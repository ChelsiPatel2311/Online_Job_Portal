import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';
import { useForm } from '../../hooks/useForm';
import {
 validateRequired,
 validateEmail,
 validatePassword,
 validateDate,
} from '../../utils/validators';

const validationSchema = {
 fullName: [
 validateRequired,
 (v) => ({ isValid: v && v.trim().length >= 3, message: 'Full name must be at least 3 characters' }),
 (v) => ({ isValid: v && /^[a-zA-Z\s]+$/.test(v.trim()), message: 'Only alphabets and spaces allowed' }),
 ],
 email: [validateRequired, validateEmail],
 dateOfBirth: [validateRequired, (v) => validateDate(v, 16)],
 password: [validateRequired, validatePassword],
 confirmPassword: [validateRequired],
};

const Register = ({ onSuccess }) => {
 const navigate = useNavigate();

 // ── Registration form state ──────────────────────────────────────────────────
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState('');
 const [showPassword, setShowPassword] = useState(false);
 const [showConfirmPassword, setShowConfirmPassword] = useState(false);

 // ── OTP modal state ──────────────────────────────────────────────────────────
 const [showOtpModal, setShowOtpModal] = useState(false);
 const [registeredEmail, setRegisteredEmail] = useState('');
 const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
 const [otpLoading, setOtpLoading] = useState(false);
 const [otpError, setOtpError] = useState('');
 const [otpSuccess, setOtpSuccess] = useState('');
 const [resendTimer, setResendTimer] = useState(0);
 const [resendLoading, setResendLoading] = useState(false);

 const otpRefs = useRef([]);
 const timerRef = useRef(null);

 useEffect(() => () => clearInterval(timerRef.current), []);

 // ── Form hook ────────────────────────────────────────────────────────────────
 const { values, errors, touched, handleChange, handleBlur, handleSubmit, resetForm } = useForm(
 {
 fullName: '',
 email: '',
 dateOfBirth: '',
 workStatus: 'Fresher',
 role: 'jobseeker',
 password: '',
 confirmPassword: '',
 },
 validationSchema,
 async (formValues) => {
 if (formValues.password !== formValues.confirmPassword) {
 setError('Passwords do not match');
 return;
 }
 try {
 setLoading(true);
 setError('');
 const response = await axiosInstance.post('/auth/register', {
 fullName: formValues.fullName.trim(),
 email: formValues.email.trim().toLowerCase(),
 password: formValues.password,
 role: formValues.role,
 dateOfBirth: formValues.dateOfBirth,
 workStatus: formValues.workStatus,
 });
 setRegisteredEmail(formValues.email.trim().toLowerCase());
 setShowOtpModal(true);
 startResendTimer();
 setTimeout(() => otpRefs.current[0]?.focus(), 300);
 } catch (err) {
 setError(err.response?.data?.message || 'Registration failed. Please try again.');
 } finally {
 setLoading(false);
 }
 }
 );

 // ── Countdown timer ──────────────────────────────────────────────────────────
 const startResendTimer = () => {
 setResendTimer(60);
 clearInterval(timerRef.current);
 timerRef.current = setInterval(() => {
 setResendTimer((prev) => {
 if (prev <= 1) { clearInterval(timerRef.current); return 0; }
 return prev - 1;
 });
 }, 1000);
 };

 // ── OTP box handlers ─────────────────────────────────────────────────────────
 const handleOtpChange = (index, value) => {
 if (!/^[0-9]?$/.test(value)) return;
 const next = [...otpDigits];
 next[index] = value;
 setOtpDigits(next);
 setOtpError('');
 // Auto-move to next box
 if (value && index < 5) {
 otpRefs.current[index + 1]?.focus();
 }
 };

 const handleOtpKeyDown = (index, e) => {
 // Move back on backspace
 if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
 otpRefs.current[index - 1]?.focus();
 }
 };

 const handleOtpPaste = (e) => {
 e.preventDefault();
 const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
 if (!pasted) return;
 const next = ['', '', '', '', '', ''];
 pasted.split('').forEach((ch, i) => { next[i] = ch; });
 setOtpDigits(next);
 otpRefs.current[Math.min(pasted.length, 5)]?.focus();
 };

 // ── Verify OTP — only on button click ───────────────────────────────────────
 const handleVerifyOtp = async () => {
 const otp = otpDigits.join('');
 if (otp.length !== 6) {
 setOtpError('Please enter all 6 digits of the OTP');
 return;
 }
 try {
 setOtpLoading(true);
 setOtpError('');
 await axiosInstance.post('/auth/verify-otp', { email: registeredEmail, otp });

 // Show success message
 setOtpSuccess(' Email verified successfully!');
 clearInterval(timerRef.current);

 // Wait 1.5s then go to login
 setTimeout(() => {
 setShowOtpModal(false);
 setOtpSuccess('');
 setOtpDigits(['', '', '', '', '', '']);
 resetForm();
 if (onSuccess) {
 onSuccess();
 } else {
 navigate('/login');
 }
 }, 1500);
 } catch (err) {
 setOtpError(err.response?.data?.message || 'Invalid OTP. Please check and try again.');
 // Clear boxes on wrong OTP
 setOtpDigits(['', '', '', '', '', '']);
 setTimeout(() => otpRefs.current[0]?.focus(), 100);
 } finally {
 setOtpLoading(false);
 }
 };

 // ── Resend OTP ───────────────────────────────────────────────────────────────
 const handleResendOtp = async () => {
 try {
 setResendLoading(true);
 setOtpError('');
 const response = await axiosInstance.post('/auth/resend-otp', { email: registeredEmail });
 setOtpDigits(['', '', '', '', '', '']);
 startResendTimer();
 setTimeout(() => otpRefs.current[0]?.focus(), 100);
 } catch (err) {
 setOtpError(err.response?.data?.message || 'Failed to resend OTP. Try again.');
 } finally {
 setResendLoading(false);
 }
 };

 // ── Render ───────────────────────────────────────────────────────────────────
 return (
 <>
 {/* ════════════════════════════════════════
 REGISTRATION FORM
 ════════════════════════════════════════ */}
 <div className="auth-container">
 <div className="auth-card" style={{ maxWidth: '500px', width: '100%' }}>
 <h2>Create Account</h2>

 {error && (
 <div style={{
 background: '#ffebee', border: '1px solid #ff4444', color: '#c62828',
 padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px',
 }}>
 {error}
 </div>
 )}

 <form onSubmit={handleSubmit} noValidate>
 {/* Full Name */}
 <div className="form-group">
 <label>Full Name *</label>
 <input
 type="text"
 name="fullName"
 value={values.fullName}
 onChange={handleChange}
 onBlur={handleBlur}
 placeholder="Enter your full name"
 style={{ borderColor: touched.fullName && errors.fullName ? '#ff4444' : '' }}
 />
 {touched.fullName && errors.fullName && <div className="error-text">{errors.fullName}</div>}
 </div>

 {/* Email */}
 <div className="form-group">
 <label>Email Address *</label>
 <input
 type="email"
 name="email"
 value={values.email}
 onChange={handleChange}
 onBlur={handleBlur}
 placeholder="Enter your email"
 style={{ borderColor: touched.email && errors.email ? '#ff4444' : '' }}
 />
 {touched.email && errors.email && <div className="error-text">{errors.email}</div>}
 </div>

 {/* Date of Birth */}
 <div className="form-group">
 <label>Date of Birth *</label>
 <input
 type="date"
 name="dateOfBirth"
 value={values.dateOfBirth}
 onChange={handleChange}
 onBlur={handleBlur}
 max={new Date(new Date().setFullYear(new Date().getFullYear() - 16))
 .toISOString().split('T')[0]}
 style={{ borderColor: touched.dateOfBirth && errors.dateOfBirth ? '#ff4444' : '' }}
 />
 {touched.dateOfBirth && errors.dateOfBirth && <div className="error-text">{errors.dateOfBirth}</div>}
 </div>

 {/* Work Status + Role */}
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
 <div className="form-group">
 <label>Work Status *</label>
 <select name="workStatus" value={values.workStatus} onChange={handleChange}>
 <option value="Fresher">Fresher</option>
 <option value="Experienced">Experienced</option>
 </select>
 </div>
 <div className="form-group">
 <label>Register As *</label>
 <select name="role" value={values.role} onChange={handleChange}>
 <option value="jobseeker">Job Seeker</option>
 <option value="student">Student</option>
 </select>
 </div>
 </div>

 {/* Password */}
 <div className="form-group">
 <label>Password *</label>
 <div style={{ position: 'relative' }}>
 <input
 type={showPassword ? 'text' : 'password'}
 name="password"
 value={values.password}
 onChange={handleChange}
 onBlur={handleBlur}
 placeholder="Min 8 chars, uppercase, number, special char"
 style={{ borderColor: touched.password && errors.password ? '#ff4444' : '', paddingRight: '48px' }}
 />
 <button type="button" onClick={() => setShowPassword(!showPassword)}
 style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
 background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#667eea' }}>
 {showPassword ? '' : ''}
 </button>
 </div>
 {touched.password && errors.password && <div className="error-text">{errors.password}</div>}
 </div>

 {/* Confirm Password */}
 <div className="form-group">
 <label>Confirm Password *</label>
 <div style={{ position: 'relative' }}>
 <input
 type={showConfirmPassword ? 'text' : 'password'}
 name="confirmPassword"
 value={values.confirmPassword}
 onChange={handleChange}
 onBlur={handleBlur}
 placeholder="Re-enter your password"
 style={{
 borderColor: touched.confirmPassword && values.confirmPassword &&
 values.password !== values.confirmPassword ? '#ff4444' : '',
 paddingRight: '48px',
 }}
 />
 <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
 style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
 background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#667eea' }}>
 {showConfirmPassword ? '' : ''}
 </button>
 </div>
 {touched.confirmPassword && values.confirmPassword &&
 values.password !== values.confirmPassword && (
 <div className="error-text">Passwords do not match</div>
 )}
 </div>

 {/* Submit Button */}
 <button
 type="submit"
 disabled={loading}
 style={{
 width: '100%', padding: '14px', marginTop: '10px',
 background: loading ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white', border: 'none', borderRadius: '8px',
 fontWeight: '700', fontSize: '16px',
 cursor: loading ? 'not-allowed' : 'pointer',
 }}
 >
 {loading ? (
 <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
 <span style={{
 width: '16px', height: '16px', border: '2px solid white',
 borderTopColor: 'transparent', borderRadius: '50%',
 animation: 'spin 0.8s linear infinite', display: 'inline-block',
 }} />
 Registering...
 </span>
 ) : 'Create Account'}
 </button>
 </form>

 <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px', color: '#666' }}>
 Already have an account?{' '}
 <Link to="/login" style={{ color: '#667eea', fontWeight: '600' }}>Login</Link>
 </div>
 </div>
 </div>

 {/* ════════════════════════════════════════
 OTP VERIFICATION MODAL
 ════════════════════════════════════════ */}
 {showOtpModal && (
 <div style={{
 position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
 background: 'rgba(0,0,0,0.65)',
 display: 'flex', alignItems: 'center', justifyContent: 'center',
 zIndex: 9999, padding: '20px',
 }}>
 <div style={{
 background: 'white', borderRadius: '20px', padding: '36px',
 maxWidth: '420px', width: '100%',
 boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
 }}>

 {/* ── Header ── */}
 <div style={{ textAlign: 'center', marginBottom: '24px' }}>
 <div style={{ fontSize: '56px', marginBottom: '12px' }}></div>
 <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>
 Verify Your Email
 </h2>
 <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.6', margin: 0 }}>
 We've sent a 6-digit OTP to your email
 </p>
 <p style={{ color: '#667eea', fontWeight: '700', fontSize: '15px', marginTop: '4px' }}>
 {registeredEmail}
 </p>
 <p style={{ color: '#999', fontSize: '12px', marginTop: '4px' }}>
 Check your inbox (and spam folder)
 </p>
 </div>

 {/* ── Success ── */}
 {otpSuccess && (
 <div style={{
 background: '#e8f5e9', color: '#1b5e20',
 padding: '14px 16px', borderRadius: '10px',
 marginBottom: '16px', fontSize: '15px',
 textAlign: 'center', fontWeight: '700',
 }}>
 {otpSuccess}
 </div>
 )}

 {/* ── Error ── */}
 {otpError && (
 <div style={{
 background: '#ffebee', color: '#c62828',
 padding: '10px 14px', borderRadius: '10px',
 marginBottom: '16px', fontSize: '13px', textAlign: 'center',
 }}>
 {otpError}
 </div>
 )}

 {/* ── 6 OTP Input Boxes ── */}
 <div style={{
 display: 'flex', gap: '10px',
 justifyContent: 'center', marginBottom: '24px',
 }}>
 {otpDigits.map((digit, i) => (
 <input
 key={i}
 ref={(el) => (otpRefs.current[i] = el)}
 type="text"
 inputMode="numeric"
 maxLength="1"
 value={digit}
 onChange={(e) => handleOtpChange(i, e.target.value)}
 onKeyDown={(e) => handleOtpKeyDown(i, e)}
 onPaste={i === 0 ? handleOtpPaste : undefined}
 style={{
 width: '52px',
 height: '60px',
 fontSize: '26px',
 fontWeight: '800',
 textAlign: 'center',
 border: `2px solid ${
 otpError ? '#ff4444' : digit ? '#667eea' : '#e1e4e8'
 }`,
 borderRadius: '12px',
 outline: 'none',
 color: '#1a1a2e',
 background: digit ? '#f0f0ff' : 'white',
 transition: 'all 0.2s ease',
 }}
 />
 ))}
 </div>

 {/* ── Verify Button ── */}
 <button
 onClick={handleVerifyOtp}
 disabled={otpLoading || otpDigits.join('').length !== 6 || !!otpSuccess}
 style={{
 width: '100%',
 padding: '14px',
 marginBottom: '16px',
 background: (otpLoading || otpDigits.join('').length !== 6 || otpSuccess)
 ? '#ccc'
 : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white',
 border: 'none',
 borderRadius: '10px',
 fontWeight: '700',
 fontSize: '16px',
 cursor: (otpLoading || otpDigits.join('').length !== 6 || otpSuccess)
 ? 'not-allowed' : 'pointer',
 transition: 'all 0.3s ease',
 }}
 >
 {otpLoading ? (
 <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
 <span style={{
 width: '16px', height: '16px',
 border: '2px solid white', borderTopColor: 'transparent',
 borderRadius: '50%', animation: 'spin 0.8s linear infinite',
 display: 'inline-block',
 }} />
 Verifying...
 </span>
 ) : 'Verify & Continue'}
 </button>

 {/* ── Resend OTP ── */}
 <div style={{ textAlign: 'center', fontSize: '14px', color: '#666', marginBottom: '12px' }}>
 Didn't receive the OTP?{' '}
 {resendTimer > 0 ? (
 <span style={{ color: '#999' }}>
 Resend in <strong style={{ color: '#667eea' }}>{resendTimer}s</strong>
 </span>
 ) : (
 <button
 onClick={handleResendOtp}
 disabled={resendLoading}
 style={{
 background: 'none', border: 'none',
 color: '#667eea', fontWeight: '700',
 cursor: resendLoading ? 'not-allowed' : 'pointer',
 fontSize: '14px', textDecoration: 'underline',
 }}
 >
 {resendLoading ? 'Sending...' : 'Resend OTP'}
 </button>
 )}
 </div>

 {/* ── Back button ── */}
 <div style={{ textAlign: 'center' }}>
 <button
 onClick={() => {
 setShowOtpModal(false);
 setOtpDigits(['', '', '', '', '', '']);
 setOtpError('');
 setOtpSuccess('');
 }}
 style={{
 background: 'none', border: 'none',
 color: '#999', fontSize: '13px', cursor: 'pointer',
 }}
 >
 ← Back to Registration
 </button>
 </div>

 </div>
 </div>
 )}
 </>
 );
};

export default Register;
