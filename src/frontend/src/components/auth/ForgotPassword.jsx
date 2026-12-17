import React, { useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { useForm } from '../../hooks/useForm';
import { validateRequired, validateEmail, validatePassword } from '../../utils/validators';

const ForgotPassword = () => {
 const [step, setStep] = useState('email');
 const [userEmail, setUserEmail] = useState('');
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState('');
 const [success, setSuccess] = useState('');

 const emailValidation = {
 email: [validateRequired, validateEmail],
 };

 const resetValidation = {
 otp: [validateRequired],
 newPassword: [validateRequired, validatePassword],
 confirmPassword: [validateRequired],
 };

 const emailForm = useForm(
 { email: '' },
 emailValidation,
 async (values) => {
 try {
 setLoading(true);
 await axiosInstance.post('/auth/forgot-password', values);
 setUserEmail(values.email);
 setStep('reset');
 setError('');
 setSuccess('OTP sent to your email');
 } catch (err) {
 setError(err.response?.data?.message || 'Failed to send OTP');
 } finally {
 setLoading(false);
 }
 }
 );

 const resetForm = useForm(
 { otp: '', newPassword: '', confirmPassword: '' },
 resetValidation,
 async (values) => {
 try {
 setLoading(true);

 if (values.newPassword !== values.confirmPassword) {
 setError('Passwords do not match');
 return;
 }

 await axiosInstance.post('/auth/reset-password', {
 email: userEmail,
 otp: values.otp,
 newPassword: values.newPassword,
 });

 setSuccess('Password reset successfully. Please login.');
 setStep('email');
 emailForm.resetForm();
 resetForm.resetForm();
 } catch (err) {
 setError(err.response?.data?.message || 'Failed to reset password');
 } finally {
 setLoading(false);
 }
 }
 );

 return (
 <div className="auth-container">
 <div className="auth-card">
 <h2>Reset Password</h2>

 {error && <div className="success-message" style={{ background: '#ffebee', borderColor: '#ff4444', color: '#ff4444' }}>{error}</div>}
 {success && <div className="success-message">{success}</div>}

 {step === 'email' ? (
 <form onSubmit={emailForm.handleSubmit}>
 <div className="form-group">
 <label>Email *</label>
 <input
 type="email"
 name="email"
 value={emailForm.values.email}
 onChange={emailForm.handleChange}
 onBlur={emailForm.handleBlur}
 />
 {emailForm.touched.email && emailForm.errors.email && (
 <div className="error-text">{emailForm.errors.email}</div>
 )}
 </div>

 <div className="form-actions">
 <button type="submit" className="submit" disabled={loading}>
 {loading ? 'Sending OTP...' : 'Send OTP'}
 </button>
 </div>
 </form>
 ) : (
 <form onSubmit={resetForm.handleSubmit}>
 <div className="form-group">
 <label>OTP *</label>
 <input
 type="text"
 name="otp"
 value={resetForm.values.otp}
 onChange={resetForm.handleChange}
 maxLength="6"
 />
 {resetForm.touched.otp && resetForm.errors.otp && (
 <div className="error-text">{resetForm.errors.otp}</div>
 )}
 </div>

 <div className="form-group password-toggle">
 <label>New Password *</label>
 <input
 type="password"
 name="newPassword"
 value={resetForm.values.newPassword}
 onChange={resetForm.handleChange}
 />
 {resetForm.touched.newPassword && resetForm.errors.newPassword && (
 <div className="error-text">{resetForm.errors.newPassword}</div>
 )}
 </div>

 <div className="form-group password-toggle">
 <label>Confirm Password *</label>
 <input
 type="password"
 name="confirmPassword"
 value={resetForm.values.confirmPassword}
 onChange={resetForm.handleChange}
 />
 {resetForm.touched.confirmPassword && resetForm.errors.confirmPassword && (
 <div className="error-text">{resetForm.errors.confirmPassword}</div>
 )}
 </div>

 <div className="form-actions">
 <button type="button" className="submit" style={{ background: '#e1e4e8', color: '#333' }} onClick={() => setStep('email')}>
 Back
 </button>
 <button type="submit" className="submit" disabled={loading}>
 {loading ? 'Resetting...' : 'Reset Password'}
 </button>
 </div>
 </form>
 )}
 </div>
 </div>
 );
};

export default ForgotPassword;
