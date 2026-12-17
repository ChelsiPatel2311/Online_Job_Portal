import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';
import { useAuth } from '../../hooks/useAuth';
import { useForm } from '../../hooks/useForm';
import { validateRequired, validateEmail } from '../../utils/validators';

const validationSchema = {
 email: [validateRequired, validateEmail],
 password: [validateRequired],
};

const Login = () => {
 const navigate = useNavigate();
 const { login } = useAuth();
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState('');
 const [showPassword, setShowPassword] = useState(false);

 const { values, errors, touched, handleChange, handleBlur, handleSubmit } = useForm(
 { email: '', password: '' },
 validationSchema,
 async (formValues) => {
 try {
 setLoading(true);
 setError('');
 const response = await axiosInstance.post('/auth/login', formValues);
 const { token, user } = response.data.data;
 login(token, user);
 if (user.role === 'jobseeker' || user.role === 'student') {
 navigate('/jobseeker-dashboard');
 } else if (user.role === 'recruiter') {
 navigate('/recruiter-dashboard');
 } else if (user.role === 'coordinator') {
 navigate('/coordinator-dashboard');
 } else if (user.role === 'admin') {
 navigate('/admin-dashboard');
 } else {
 navigate('/');
 }
 } catch (err) {
 setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
 } finally {
 setLoading(false);
 }
 }
 );

 return (
 <div className="auth-container">
 <div className="auth-card">
 <h2>Login</h2>

 {error && (
 <div
 style={{
 background: '#ffebee',
 border: '1px solid #ff4444',
 color: '#c62828',
 padding: '12px 16px',
 borderRadius: '8px',
 marginBottom: '20px',
 fontSize: '14px',
 }}
 >
 {error}
 </div>
 )}

 <form onSubmit={handleSubmit}>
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
 {touched.email && errors.email && (
 <div className="error-text">{errors.email}</div>
 )}
 </div>

 <div className="form-group password-toggle">
 <label>Password *</label>
 <div style={{ position: 'relative' }}>
 <input
 type={showPassword ? 'text' : 'password'}
 name="password"
 value={values.password}
 onChange={handleChange}
 onBlur={handleBlur}
 placeholder="Enter your password"
 style={{
 borderColor: touched.password && errors.password ? '#ff4444' : '',
 paddingRight: '48px',
 }}
 />
 <button
 type="button"
 onClick={() => setShowPassword(!showPassword)}
 style={{
 position: 'absolute',
 right: '12px',
 top: '50%',
 transform: 'translateY(-50%)',
 background: 'none',
 border: 'none',
 cursor: 'pointer',
 fontSize: '18px',
 color: '#667eea',
 }}
 >
 {showPassword ? '' : ''}
 </button>
 </div>
 {touched.password && errors.password && (
 <div className="error-text">{errors.password}</div>
 )}
 </div>

 <div style={{ textAlign: 'right', marginBottom: '24px', marginTop: '-8px' }}>
 <Link
 to="/forgot-password"
 style={{ color: '#667eea', fontSize: '13px', fontWeight: '600' }}
 >
 Forgot Password?
 </Link>
 </div>

 <button
 type="submit"
 disabled={loading}
 style={{
 width: '100%',
 padding: '14px',
 background: loading
 ? '#ccc'
 : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white',
 border: 'none',
 borderRadius: '8px',
 fontWeight: '700',
 fontSize: '16px',
 cursor: loading ? 'not-allowed' : 'pointer',
 transition: 'all 0.3s ease',
 }}
 >
 {loading ? (
 <span>
 <span
 style={{
 display: 'inline-block',
 width: '16px',
 height: '16px',
 border: '2px solid white',
 borderTopColor: 'transparent',
 borderRadius: '50%',
 animation: 'spin 0.8s linear infinite',
 marginRight: '8px',
 verticalAlign: 'middle',
 }}
 />
 Logging in...
 </span>
 ) : (
 'Login'
 )}
 </button>
 </form>

 <div className="auth-footer">
 Don't have an account?{' '}
 <Link to="/register" style={{ color: '#667eea', fontWeight: '600' }}>
 Register
 </Link>
 </div>
 </div>
 </div>
 );
};

export default Login;
