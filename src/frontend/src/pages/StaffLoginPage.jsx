import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../hooks/useAuth';

// ── Fixed Admin credentials ──────────────────────────────────────────────────
const ADMIN_USERNAME = 'MCA_09';
const ADMIN_PASSWORD = 'MC@_09';

const ROLES = [
 {
 id: 'admin',
 label: 'Admin',
 color: '#e53935',
 bg: '#ffebee',
 border: '#ef9a9a',
 desc: 'Manage users, recruiters & platform',
 dashboard: '/admin-dashboard',
 icon: '',
 },
 {
 id: 'recruiter',
 label: 'Recruiter',
 color: '#1565c0',
 bg: '#e3f2fd',
 border: '#90caf9',
 desc: 'Post jobs & manage candidates',
 dashboard: '/recruiter-dashboard',
 icon: '',
 },
 {
 id: 'coordinator',
 label: 'Campus Coordinator',
 color: '#2e7d32',
 bg: '#e8f5e9',
 border: '#a5d6a7',
 desc: 'Manage placement drives & students',
 dashboard: '/coordinator-dashboard',
 icon: '',
 },
];

// ── STEP 1: Role Selection (Dropdown) ────────────────────────────────────────
const RoleSelection = ({ onSelect }) => {
 const [selectedId, setSelectedId] = useState('');
 const [error, setError] = useState('');

 const handleContinue = () => {
 if (!selectedId) { setError('Please select a role to continue.'); return; }
 const role = ROLES.find(r => r.id === selectedId);
 onSelect(role);
 };

 const selectedRole = ROLES.find(r => r.id === selectedId);

 return (
 <div>
 <div style={{ textAlign: 'center', marginBottom: '28px' }}>
 <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>
 Staff Login
 </h2>
 <p style={{ color: '#666', fontSize: '14px' }}>
 Select your role to access your dashboard
 </p>
 </div>

 {/* Dropdown */}
 <div style={{ marginBottom: '20px' }}>
 <label style={{ display: 'block', fontWeight: '700', marginBottom: '10px', color: '#333', fontSize: '15px' }}>
 Select Your Role *
 </label>
 <select
 value={selectedId}
 onChange={(e) => { setSelectedId(e.target.value); setError(''); }}
 style={{
 width: '100%',
 border: `2px solid ${selectedRole ? selectedRole.color : '#e1e4e8'}`,
 borderRadius: '10px',
 padding: '14px 16px',
 fontSize: '15px',
 fontWeight: '600',
 outline: 'none',
 cursor: 'pointer',
 background: selectedRole ? selectedRole.bg : 'white',
 color: selectedRole ? selectedRole.color : '#333',
 transition: 'all 0.2s ease',
 }}
 >
 <option value="" style={{ color: '#333', background: 'white', fontWeight: '400' }}>
 -- Select Role --
 </option>
 {ROLES.map(role => (
 <option key={role.id} value={role.id} style={{ color: '#333', background: 'white', fontWeight: '600' }}>
 {role.label} — {role.desc}
 </option>
 ))}
 </select>
 {error && <div style={{ color: '#c62828', fontSize: '13px', marginTop: '6px' }}>{error}</div>}
 </div>

 {/* Selected role info */}
 {selectedRole && (
 <div style={{
 background: selectedRole.bg,
 border: `1px solid ${selectedRole.border}`,
 borderRadius: '10px', padding: '12px 16px',
 marginBottom: '20px',
 display: 'flex', alignItems: 'center', gap: '10px',
 }}>
 <div style={{
 width: '36px', height: '36px', borderRadius: '8px',
 background: selectedRole.color,
 display: 'flex', alignItems: 'center', justifyContent: 'center',
 color: 'white', fontWeight: '800', fontSize: '14px', flexShrink: 0,
 }}>
 {selectedRole.label[0]}
 </div>
 <div>
 <div style={{ fontWeight: '700', color: selectedRole.color, fontSize: '14px' }}>
 {selectedRole.label}
 </div>
 <div style={{ color: '#666', fontSize: '12px' }}>{selectedRole.desc}</div>
 </div>
 </div>
 )}

 {/* Continue button */}
 <button
 type="button"
 onClick={handleContinue}
 disabled={!selectedId}
 style={{
 width: '100%', padding: '14px',
 background: selectedRole
 ? selectedRole.color
 : '#ccc',
 color: 'white', border: 'none', borderRadius: '10px',
 fontWeight: '700', fontSize: '16px',
 cursor: selectedId ? 'pointer' : 'not-allowed',
 transition: 'all 0.2s ease',
 }}
 >
 {selectedId ? `Continue as ${selectedRole?.label}` : 'Select a Role to Continue'}
 </button>

 <div style={{ marginTop: '20px', textAlign: 'center', borderTop: '1px solid #f0f0f0', paddingTop: '16px' }}>
 <p style={{ color: '#999', fontSize: '13px', marginBottom: '6px' }}>
 Are you a Job Seeker or Student?
 </p>
 <Link to="/login" style={{ color: '#667eea', fontWeight: '700', fontSize: '14px' }}>
 Go to User Login
 </Link>
 </div>
 </div>
 );
};

// ── STEP 2A: Admin Login (fixed credentials) ──────────────────────────────────
const AdminLogin = ({ role, onBack }) => {
 const navigate = useNavigate();
 const { login } = useAuth();

 const [username,     setUsername]     = useState('');
 const [password,     setPassword]     = useState('');
 const [showPassword, setShowPassword] = useState(false);
 const [loading,      setLoading]      = useState(false);
 const [error,        setError]        = useState('');

 const handleSubmit = async (e) => {
 e.preventDefault();
 setError('');

 if (!username.trim()) { setError('Username is required.'); return; }
 if (!password)        { setError('Password is required.'); return; }

 // Validate fixed credentials
 if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
 setError('Invalid credentials. Please check your username and password.');
 return;
 }

 try {
 setLoading(true);
 // Login with real backend — admin account is seeded on server start
 const res = await axiosInstance.post('/auth/login', {
 email:    'admin@jobportal.com',
 password: ADMIN_PASSWORD,
 });
 const { token, user } = res.data.data;
 login(token, user);
 navigate(role.dashboard);
 } catch (err) {
 const msg = err.response?.data?.message || '';
 if (msg.includes('verify')) {
 setError('Admin account not verified. Please restart the backend server to auto-create the admin account.');
 } else {
 setError(msg || 'Login failed. Please restart the backend server.');
 }
 } finally {
 setLoading(false);
 }
 };

 return (
 <div>
 {/* Header */}
 <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
 <button type="button" onClick={onBack} style={{
 background: '#f0f0f0', border: 'none', borderRadius: '8px',
 padding: '8px 14px', cursor: 'pointer', fontWeight: '600', fontSize: '13px', color: '#555',
 }}>
 ← Back
 </button>
 <div>
 <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#1a1a2e', margin: 0 }}>
 Admin Login
 </h2>
 <p style={{ color: '#666', fontSize: '13px', margin: 0 }}>Enter admin credentials</p>
 </div>
 </div>

 {/* Admin Credentials — clean display only */}
 <div style={{
 background: '#f8f9ff', border: '1px solid #e8eaf0',
 borderRadius: '10px', padding: '12px 16px', marginBottom: '20px',
 }}>
 <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '13px', marginBottom: '4px' }}>
 Admin Credentials
 </div>
 <div style={{ fontSize: '13px', color: '#555' }}>
 Username: <strong>MCA_09</strong> &nbsp;|&nbsp; Password: <strong>MC@_09</strong>
 </div>
 </div>

 {error && (
 <div style={{
 background: '#ffebee', border: '1px solid #ff4444', color: '#c62828',
 padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px',
 }}>
 {error}
 </div>
 )}

 <form onSubmit={handleSubmit} noValidate>
 <div style={{ marginBottom: '16px' }}>
 <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#333', fontSize: '14px' }}>
 Username *
 </label>
 <input
 type="text"
 value={username}
 onChange={(e) => setUsername(e.target.value)}
 placeholder="Enter admin username"
 style={{
 width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px',
 padding: '12px 16px', fontSize: '14px', outline: 'none',
 }}
 onFocus={(e) => e.target.style.borderColor = role.color}
 onBlur={(e) => e.target.style.borderColor = '#e1e4e8'}
 />
 </div>

 <div style={{ marginBottom: '24px' }}>
 <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#333', fontSize: '14px' }}>
 Password *
 </label>
 <div style={{ position: 'relative' }}>
 <input
 type={showPassword ? 'text' : 'password'}
 value={password}
 onChange={(e) => setPassword(e.target.value)}
 placeholder="Enter admin password"
 style={{
 width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px',
 padding: '12px 48px 12px 16px', fontSize: '14px', outline: 'none',
 }}
 onFocus={(e) => e.target.style.borderColor = role.color}
 onBlur={(e) => e.target.style.borderColor = '#e1e4e8'}
 />
 <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
 position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
 background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#667eea',
 }}>
 {showPassword ? '' : ''}
 </button>
 </div>
 </div>

 <button type="submit" disabled={loading} style={{
 width: '100%', padding: '14px',
 background: loading ? '#ccc' : role.color,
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
 Signing in...
 </span>
 ) : 'Login as Admin'}
 </button>
 </form>
 </div>
 );
};

// ── STEP 2B: Recruiter / Coordinator Login ────────────────────────────────────
const StaffRoleLogin = ({ role, onBack }) => {
 const navigate = useNavigate();
 const { login } = useAuth();

 const [email, setEmail] = useState('');
 const [password, setPassword] = useState('');
 const [showPassword, setShowPassword] = useState(false);
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState('');

 const handleSubmit = async (e) => {
 e.preventDefault();
 setError('');
 if (!email.trim()) { setError('Email is required.'); return; }
 if (!password) { setError('Password is required.'); return; }

 try {
 setLoading(true);
 const response = await axiosInstance.post('/auth/login', {
 email: email.trim().toLowerCase(),
 password,
 });
 const { token, user } = response.data.data;

 if (user.role !== role.id) {
 setError(`This account is registered as "${user.role}", not "${role.label}".`);
 return;
 }

 login(token, user);
 navigate(role.dashboard);
 } catch (err) {
 setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
 } finally {
 setLoading(false);
 }
 };

 return (
 <div>
 {/* Header */}
 <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
 <button type="button" onClick={onBack} style={{
 background: '#f0f0f0', border: 'none', borderRadius: '8px',
 padding: '8px 14px', cursor: 'pointer', fontWeight: '600', fontSize: '13px', color: '#555',
 }}>
 ← Back
 </button>
 <div>
 <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#1a1a2e', margin: 0 }}>
 {role.label} Login
 </h2>
 <p style={{ color: '#666', fontSize: '13px', margin: 0 }}>Sign in to your dashboard</p>
 </div>
 </div>

 {/* Role badge */}
 <div style={{
 background: role.bg, border: `1px solid ${role.border}`,
 borderRadius: '10px', padding: '10px 16px', marginBottom: '20px',
 display: 'flex', alignItems: 'center', gap: '10px',
 }}>
 <span style={{ fontSize: '20px' }}>{role.icon}</span>
 <span style={{ fontWeight: '700', color: role.color, fontSize: '14px' }}>
 Logging in as {role.label}
 </span>
 </div>

 {error && (
 <div style={{
 background: '#ffebee', border: '1px solid #ff4444', color: '#c62828',
 padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px',
 }}>
 {error}
 </div>
 )}

 <form onSubmit={handleSubmit} noValidate>
 <div style={{ marginBottom: '16px' }}>
 <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#333', fontSize: '14px' }}>
 Email Address *
 </label>
 <input
 type="email"
 value={email}
 onChange={(e) => setEmail(e.target.value)}
 placeholder="Enter your registered email"
 style={{
 width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px',
 padding: '12px 16px', fontSize: '14px', outline: 'none',
 }}
 onFocus={(e) => e.target.style.borderColor = role.color}
 onBlur={(e) => e.target.style.borderColor = '#e1e4e8'}
 />
 </div>

 <div style={{ marginBottom: '8px' }}>
 <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#333', fontSize: '14px' }}>
 Password *
 </label>
 <div style={{ position: 'relative' }}>
 <input
 type={showPassword ? 'text' : 'password'}
 value={password}
 onChange={(e) => setPassword(e.target.value)}
 placeholder="Enter your password"
 style={{
 width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px',
 padding: '12px 48px 12px 16px', fontSize: '14px', outline: 'none',
 }}
 onFocus={(e) => e.target.style.borderColor = role.color}
 onBlur={(e) => e.target.style.borderColor = '#e1e4e8'}
 />
 <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
 position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
 background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#667eea',
 }}>
 {showPassword ? '' : ''}
 </button>
 </div>
 </div>

 <div style={{ textAlign: 'right', marginBottom: '24px' }}>
 <Link to="/forgot-password" style={{ color: '#667eea', fontSize: '13px', fontWeight: '600' }}>
 Forgot Password?
 </Link>
 </div>

 <button type="submit" disabled={loading} style={{
 width: '100%', padding: '14px',
 background: loading ? '#ccc' : role.color,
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
 Signing in...
 </span>
 ) : `Login as ${role.label}`}
 </button>
 </form>

 {/* Register link */}
 <div style={{
 marginTop: '20px', textAlign: 'center',
 borderTop: '1px solid #f0f0f0', paddingTop: '20px',
 }}>
 <p style={{ color: '#666', fontSize: '13px', marginBottom: '8px' }}>
 Don't have an account?
 </p>
 <Link
 to={`/staff-register?role=${role.id}`}
 style={{
 display: 'inline-block',
 background: role.bg,
 color: role.color,
 border: `2px solid ${role.border}`,
 padding: '8px 24px',
 borderRadius: '8px',
 fontWeight: '700',
 fontSize: '14px',
 textDecoration: 'none',
 }}
 >
 Register as {role.label}
 </Link>
 </div>
 </div>
 );
};

// ── Main StaffLoginPage ───────────────────────────────────────────────────────
const StaffLoginPage = () => {
 const navigate = useNavigate();
 const { login } = useAuth();
 const [step, setStep] = useState('select');
 const [selectedRole, setSelectedRole] = useState(null);

 const handleRoleSelect = (role) => {
 setSelectedRole(role);
 setStep('login');
 };

 const handleBack = () => {
 setStep('select');
 setSelectedRole(null);
 };

 return (
 <div style={{
 minHeight: '100vh',
 background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
 display: 'flex', alignItems: 'center', justifyContent: 'center',
 padding: '20px',
 }}>
 <div style={{ width: '100%', maxWidth: '480px' }}>

 {/* Top header */}
 <div style={{ textAlign: 'center', marginBottom: '28px' }}>
 <h1 style={{ color: 'white', fontSize: '26px', fontWeight: '800', marginBottom: '6px' }}>
 {step === 'select' ? 'Staff Portal' : `${selectedRole?.label} Portal`}
 </h1>
 <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '14px' }}>
 {step === 'select'
 ? 'Select your role to continue'
 : `Sign in to your ${selectedRole?.label} dashboard`}
 </p>
 </div>

 {/* Card */}
 <div style={{
 background: 'white', borderRadius: '20px', padding: '32px',
 boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
 }}>
 {step === 'select' && (
 <RoleSelection onSelect={handleRoleSelect} />
 )}

 {step === 'login' && selectedRole?.id === 'admin' && (
 <AdminLogin role={selectedRole} onBack={handleBack} />
 )}

 {step === 'login' && selectedRole?.id !== 'admin' && (
 <StaffRoleLogin role={selectedRole} onBack={handleBack} />
 )}
 </div>

 {/* Back to home */}
 <div style={{ textAlign: 'center', marginTop: '20px' }}>
 <Link to="/" style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>
 ← Back to Home
 </Link>
 </div>
 </div>
 </div>
 );
};

export default StaffLoginPage;
