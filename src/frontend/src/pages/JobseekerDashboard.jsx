import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ApplicationTracker from '../components/jobseeker/ApplicationTracker';
import JobseekerProfileForm from '../components/jobseeker/JobseekerProfileForm';
import MyQuizResults from '../components/jobseeker/MyQuizResults';
import LearningSection from '../components/jobseeker/LearningSection';
import QuizBrowser from '../components/jobseeker/QuizBrowser';
import ChatWindow from '../components/chat/ChatWindow';
import JobRecommendations from '../components/jobseeker/JobRecommendations';
import MyInterviews from '../components/jobseeker/MyInterviews';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../hooks/useAuth';
import ResumeBuilder from '../features/resumeBuilder/ResumeBuilder';
import { formatDate } from '../utils/helpers';

// Notification type → badge colours (rendered next to every notification title)
const NOTIF_TYPE_COLORS = {
  interview:    { background: '#f3e5f5', color: '#7b1fa2' },
  application:  { background: '#fff3e0', color: '#e65100' },
  announcement: { background: '#e3f2fd', color: '#1565c0' },
  complaint:    { background: '#ffebee', color: '#c62828' },
  urgent:       { background: '#ffebee', color: '#c62828' },
};

// ── Inline Profile View + Edit ────────────────────────────────────────────────
const ProfileSection = ({ profile, user, onProfileUpdated }) => {
 const navigate = useNavigate();
 const [editMode, setEditMode] = useState(false);
 const [saving, setSaving] = useState(false);
 const [error, setError] = useState('');
 const [success, setSuccess] = useState('');

 // Form state pre-filled from profile
 const [form, setForm] = useState({
 contactNumber: '',
 gender: '',
 city: '',
 state: '',
 country: 'India',
 workStatus: 'Fresher',
 languagesKnown: '',
 achievements: '',
 linkedinUrl: '',
 githubUrl: '',
 portfolioUrl: '',
 });

 // Pre-fill form when profile loads or edit mode opens
 useEffect(() => {
 if (profile) {
 setForm({
 contactNumber: profile.contactNumber || '',
 gender: profile.gender || '',
 city: profile.city || '',
 state: profile.state || '',
 country: profile.country || 'India',
 workStatus: profile.workStatus || 'Fresher',
 languagesKnown: Array.isArray(profile.languagesKnown)
 ? profile.languagesKnown.join(', ')
 : profile.languagesKnown || '',
 achievements: profile.achievements || '',
 linkedinUrl: profile.linkedinUrl || '',
 githubUrl: profile.githubUrl || '',
 portfolioUrl: profile.portfolioUrl || '',
 });
 }
 }, [profile]);

 const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

 const handleSave = async () => {
 try {
 setSaving(true);
 setError('');
 const endpoint = user?.role === 'student' ? '/profile/student' : '/profile/jobseeker';
 const payload = {
 ...form,
 languagesKnown: form.languagesKnown.split(',').map((s) => s.trim()).filter(Boolean),
 // Keep existing arrays unchanged
 qualifications: profile?.qualifications || [],
 technicalSkills: profile?.technicalSkills || [],
 softSkills: profile?.softSkills || [],
 certifications: profile?.certifications || [],
 toolsKnown: profile?.toolsKnown || [],
 experience: profile?.experience || [],
 };
 if (user?.role === 'student') {
 payload.collegeName = profile?.collegeName || '';
 payload.studentID = profile?.studentID || '';
 payload.enrollmentNo = profile?.enrollmentNo || '';
 payload.course = profile?.course || '';
 payload.branch = profile?.branch || '';
 payload.yearOfStudy = profile?.yearOfStudy || 1;
 payload.cgpa = profile?.cgpa || 0;
 }
 await axiosInstance.post(endpoint, payload);
 setSuccess('Profile updated successfully!');
 setEditMode(false);
 onProfileUpdated();
 setTimeout(() => setSuccess(''), 3000);
 } catch (err) {
 setError(err.response?.data?.message || 'Failed to update profile.');
 } finally {
 setSaving(false);
 }
 };

 const inputStyle = {
 width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px',
 padding: '9px 12px', fontSize: '14px', outline: 'none', fontFamily: 'inherit',
 };
 const labelStyle = { display: 'block', fontWeight: '600', fontSize: '12px', color: '#999', marginBottom: '4px' };

 const Field = ({ label, value }) => (
 <div style={{ padding: '12px 16px', background: '#f8f9ff', borderRadius: '10px' }}>
 <div style={labelStyle}>{label}</div>
 <div style={{ fontWeight: '600', color: '#1a1a2e', fontSize: '14px' }}>{value || '—'}</div>
 </div>
 );

 const TagList = ({ items, color = '#667eea', bg = '#f0f0ff' }) => (
 <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
 {(items || []).map((item, i) => (
 <span key={i} style={{
 background: bg, color, border: `1px solid ${color}40`,
 padding: '4px 12px', borderRadius: '12px', fontSize: '13px', fontWeight: '500',
 }}>{item}</span>
 ))}
 </div>
 );

 if (!profile) {
 return (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '24px' }}>My Profile</h1>
 <div style={{ background: 'white', borderRadius: '14px', padding: '60px 24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)', textAlign: 'center' }}>
 <p style={{ color: '#666', marginBottom: '20px', fontSize: '16px' }}>Profile not created yet.</p>
 <button onClick={() => navigate('/create-profile')} style={{
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white', border: 'none', padding: '12px 32px',
 borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '15px',
 }}>
 Create Profile
 </button>
 </div>
 </div>
 );
 }

 return (
 <div>
 {/* Header */}
 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', margin: 0 }}>My Profile</h1>
 <div style={{ display: 'flex', gap: '10px' }}>
 {!editMode ? (
 <button onClick={() => setEditMode(true)} style={{
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white', border: 'none', padding: '10px 24px',
 borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '14px',
 }}>
 Edit Profile
 </button>
 ) : (
 <>
 <button onClick={() => { setEditMode(false); setError(''); }} style={{
 background: '#e1e4e8', color: '#333', border: 'none',
 padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px',
 }}>
 Cancel
 </button>
 <button onClick={handleSave} disabled={saving} style={{
 background: saving ? '#ccc' : 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
 color: 'white', border: 'none', padding: '10px 24px',
 borderRadius: '8px', cursor: saving ? 'not-allowed' : 'pointer', fontWeight: '700', fontSize: '14px',
 }}>
 {saving ? 'Saving...' : 'Save Changes'}
 </button>
 </>
 )}
 <button onClick={() => navigate('/create-profile')} style={{
 background: 'none', border: '2px solid #667eea', color: '#667eea',
 padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px',
 }}>
 Full Edit
 </button>
 </div>
 </div>

 {/* Messages */}
 {error && <div style={{ background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>{error}</div>}
 {success && <div style={{ background: '#e8f5e9', color: '#1b5e20', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: '700' }}> {success}</div>}

 {/* ── VIEW MODE ── */}
 {!editMode && (
 <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

 {/* Personal Info */}
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#667eea', marginBottom: '16px', paddingBottom: '8px', borderBottom: '2px solid #f0f0f0' }}>
 Personal Information
 </h2>
 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
 <Field label="Contact Number" value={profile.contactNumber} />
 <Field label="Gender" value={profile.gender} />
 <Field label="City" value={profile.city} />
 <Field label="State" value={profile.state} />
 <Field label="Country" value={profile.country} />
 <Field label="Work Status" value={profile.workStatus} />
 <Field label="Languages Known" value={Array.isArray(profile.languagesKnown) ? profile.languagesKnown.join(', ') : profile.languagesKnown} />
 <Field label="Profile Status" value={profile.profileCompleted ? 'Completed ' : 'Incomplete '} />
 </div>
 {profile.achievements && (
 <div style={{ marginTop: '12px', padding: '12px 16px', background: '#f8f9ff', borderRadius: '10px' }}>
 <div style={labelStyle}>Achievements</div>
 <div style={{ color: '#333', fontSize: '14px', lineHeight: '1.6' }}>{profile.achievements}</div>
 </div>
 )}
 </div>

 {/* Student Info */}
 {user?.role === 'student' && (
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#3949ab', marginBottom: '16px', paddingBottom: '8px', borderBottom: '2px solid #f0f0f0' }}>
 Student Information
 </h2>
 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
 <Field label="College Name" value={profile.collegeName} />
 <Field label="Course" value={profile.course} />
 <Field label="Branch" value={profile.branch} />
 <Field label="Year of Study" value={profile.yearOfStudy ? `Year ${profile.yearOfStudy}` : null} />
 <Field label="Student ID" value={profile.studentID} />
 <Field label="Enrollment No" value={profile.enrollmentNo} />
 <Field label="CGPA" value={profile.cgpa} />
 <Field label="Placement Status" value={profile.placementStatus} />
 </div>
 </div>
 )}

 {/* Education */}
 {profile.qualifications?.length > 0 && (
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#667eea', marginBottom: '16px', paddingBottom: '8px', borderBottom: '2px solid #f0f0f0' }}>
 Education
 </h2>
 {profile.qualifications.map((q, i) => (
 <div key={i} style={{ padding: '14px 16px', background: '#f8f9ff', borderRadius: '10px', marginBottom: '10px' }}>
 <div style={{ fontWeight: '700', color: '#1a1a2e', marginBottom: '4px' }}>
 {q.qualification}{q.courseName && ` — ${q.courseName}`}{q.specialization && ` (${q.specialization})`}
 </div>
 <div style={{ color: '#667eea', fontSize: '13px', marginBottom: '2px' }}>
 {q.collegeName}{q.boardName && ` | ${q.boardName}`}
 </div>
 <div style={{ color: '#999', fontSize: '12px' }}>
 Year: {q.yearOfPassing}{q.percentage ? ` | ${q.percentage}%` : ''}{q.cgpa ? ` | CGPA: ${q.cgpa}` : ''}
 </div>
 </div>
 ))}
 </div>
 )}

 {/* Skills */}
 {(profile.technicalSkills?.length > 0 || profile.softSkills?.length > 0 || profile.certifications?.length > 0 || profile.toolsKnown?.length > 0) && (
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#667eea', marginBottom: '16px', paddingBottom: '8px', borderBottom: '2px solid #f0f0f0' }}>
 Skills & Certifications
 </h2>
 {profile.technicalSkills?.length > 0 && (
 <div style={{ marginBottom: '16px' }}>
 <div style={{ ...labelStyle, marginBottom: '8px', fontSize: '13px' }}>Technical Skills</div>
 <TagList items={profile.technicalSkills} color="#667eea" bg="#f0f0ff" />
 </div>
 )}
 {profile.softSkills?.length > 0 && (
 <div style={{ marginBottom: '16px' }}>
 <div style={{ ...labelStyle, marginBottom: '8px', fontSize: '13px' }}>Soft Skills</div>
 <TagList items={profile.softSkills} color="#764ba2" bg="#f5f0ff" />
 </div>
 )}
 {profile.certifications?.length > 0 && (
 <div style={{ marginBottom: '16px' }}>
 <div style={{ ...labelStyle, marginBottom: '8px', fontSize: '13px' }}>Certifications</div>
 <TagList items={profile.certifications} color="#ff6b6b" bg="#fff0f0" />
 </div>
 )}
 {profile.toolsKnown?.length > 0 && (
 <div>
 <div style={{ ...labelStyle, marginBottom: '8px', fontSize: '13px' }}>Tools Known</div>
 <TagList items={profile.toolsKnown} color="#28a745" bg="#f0fff4" />
 </div>
 )}
 </div>
 )}

 {/* Experience */}
 {profile.experience?.length > 0 && (
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#667eea', marginBottom: '16px', paddingBottom: '8px', borderBottom: '2px solid #f0f0f0' }}>
 Experience
 </h2>
 {profile.experience.map((exp, i) => (
 <div key={i} style={{ padding: '14px 16px', background: '#f8f9ff', borderRadius: '10px', marginBottom: '10px' }}>
 <div style={{ fontWeight: '700', color: '#1a1a2e', marginBottom: '4px' }}>
 {exp.role || exp.type}{exp.companyName && ` at ${exp.companyName}`}
 </div>
 {exp.duration && <div style={{ color: '#667eea', fontSize: '13px', marginBottom: '4px' }}>{exp.duration}</div>}
 {exp.responsibilities && <div style={{ color: '#666', fontSize: '13px', lineHeight: '1.5' }}>{exp.responsibilities}</div>}
 </div>
 ))}
 </div>
 )}

 {/* Online Profiles */}
 {(profile.linkedinUrl || profile.githubUrl || profile.portfolioUrl || profile.resumeUrl) && (
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#667eea', marginBottom: '16px', paddingBottom: '8px', borderBottom: '2px solid #f0f0f0' }}>
 Online Profiles & Resume
 </h2>
 <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
 {profile.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" style={{ background: '#0077b5', color: 'white', padding: '8px 18px', borderRadius: '8px', textDecoration: 'none', fontWeight: '600', fontSize: '13px' }}>LinkedIn</a>}
 {profile.githubUrl && <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" style={{ background: '#333', color: 'white', padding: '8px 18px', borderRadius: '8px', textDecoration: 'none', fontWeight: '600', fontSize: '13px' }}>GitHub</a>}
 {profile.portfolioUrl && <a href={profile.portfolioUrl} target="_blank" rel="noopener noreferrer" style={{ background: '#ff6b6b', color: 'white', padding: '8px 18px', borderRadius: '8px', textDecoration: 'none', fontWeight: '600', fontSize: '13px' }}>Portfolio</a>}
 {profile.resumeUrl && <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" style={{ background: '#28a745', color: 'white', padding: '8px 18px', borderRadius: '8px', textDecoration: 'none', fontWeight: '600', fontSize: '13px' }}>View Resume</a>}
 </div>
 </div>
 )}
 </div>
 )}

 {/* ── EDIT MODE ── */}
 {editMode && (
 <div style={{ background: 'white', borderRadius: '14px', padding: '28px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <p style={{ color: '#666', fontSize: '14px', marginBottom: '24px', background: '#fff3e0', padding: '10px 14px', borderRadius: '8px', border: '1px solid #ffcc02' }}>
 Editing basic info. For education, skills, experience — use <strong>Full Edit</strong>.
 </p>

 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
 <div>
 <label style={labelStyle}>Contact Number</label>
 <input type="tel" value={form.contactNumber} onChange={(e) => set('contactNumber', e.target.value)} placeholder="10-digit number" style={inputStyle} onFocus={(e) => e.target.style.borderColor = '#667eea'} onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
 </div>
 <div>
 <label style={labelStyle}>Gender</label>
 <select value={form.gender} onChange={(e) => set('gender', e.target.value)} style={inputStyle}>
 <option value="">Select</option>
 <option value="Male">Male</option>
 <option value="Female">Female</option>
 <option value="Other">Other</option>
 </select>
 </div>
 <div>
 <label style={labelStyle}>City</label>
 <input type="text" value={form.city} onChange={(e) => set('city', e.target.value)} placeholder="Your city" style={inputStyle} onFocus={(e) => e.target.style.borderColor = '#667eea'} onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
 </div>
 <div>
 <label style={labelStyle}>State</label>
 <input type="text" value={form.state} onChange={(e) => set('state', e.target.value)} placeholder="Your state" style={inputStyle} onFocus={(e) => e.target.style.borderColor = '#667eea'} onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
 </div>
 <div>
 <label style={labelStyle}>Country</label>
 <input type="text" value={form.country} onChange={(e) => set('country', e.target.value)} placeholder="Country" style={inputStyle} onFocus={(e) => e.target.style.borderColor = '#667eea'} onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
 </div>
 <div>
 <label style={labelStyle}>Work Status</label>
 <select value={form.workStatus} onChange={(e) => set('workStatus', e.target.value)} style={inputStyle}>
 <option value="Fresher">Fresher</option>
 <option value="Experienced">Experienced</option>
 </select>
 </div>
 <div style={{ gridColumn: '1 / -1' }}>
 <label style={labelStyle}>Languages Known (comma separated)</label>
 <input type="text" value={form.languagesKnown} onChange={(e) => set('languagesKnown', e.target.value)} placeholder="e.g., English, Hindi, Gujarati" style={inputStyle} onFocus={(e) => e.target.style.borderColor = '#667eea'} onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
 </div>
 <div style={{ gridColumn: '1 / -1' }}>
 <label style={labelStyle}>LinkedIn URL</label>
 <input type="url" value={form.linkedinUrl} onChange={(e) => set('linkedinUrl', e.target.value)} placeholder="https://linkedin.com/in/..." style={inputStyle} onFocus={(e) => e.target.style.borderColor = '#667eea'} onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
 </div>
 <div>
 <label style={labelStyle}>GitHub URL</label>
 <input type="url" value={form.githubUrl} onChange={(e) => set('githubUrl', e.target.value)} placeholder="https://github.com/..." style={inputStyle} onFocus={(e) => e.target.style.borderColor = '#667eea'} onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
 </div>
 <div>
 <label style={labelStyle}>Portfolio URL</label>
 <input type="url" value={form.portfolioUrl} onChange={(e) => set('portfolioUrl', e.target.value)} placeholder="https://yourportfolio.com" style={inputStyle} onFocus={(e) => e.target.style.borderColor = '#667eea'} onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
 </div>
 <div style={{ gridColumn: '1 / -1' }}>
 <label style={labelStyle}>Achievements</label>
 <textarea value={form.achievements} onChange={(e) => set('achievements', e.target.value)} rows="3" placeholder="Awards, achievements, extra-curricular..." style={{ ...inputStyle, resize: 'vertical' }} onFocus={(e) => e.target.style.borderColor = '#667eea'} onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
 </div>
 </div>

 <div style={{ display: 'flex', gap: '12px' }}>
 <button onClick={handleSave} disabled={saving} style={{
 background: saving ? '#ccc' : 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
 color: 'white', border: 'none', padding: '12px 32px',
 borderRadius: '8px', cursor: saving ? 'not-allowed' : 'pointer', fontWeight: '700', fontSize: '15px',
 }}>
 {saving ? 'Saving...' : 'Save Changes'}
 </button>
 <button onClick={() => { setEditMode(false); setError(''); }} style={{
 background: '#e1e4e8', color: '#333', border: 'none',
 padding: '12px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px',
 }}>
 Cancel
 </button>
 </div>
 </div>
 )}
 </div>
 );
};

const sidebarItems = [
 { id: 'overview',        label: 'Dashboard'          },
 { id: 'jobs',            label: 'Browse Jobs'         },
 { id: 'recommendations', label: 'AI Job Matches'      },
 { id: 'applications',    label: 'My Applications'     },
 { id: 'interviews',      label: 'Interviews'          },
 { id: 'chat',            label: 'Messages'            },
 { id: 'learning',        label: 'Learning Materials'  },
 { id: 'quizzes',         label: 'Take Quizzes'        },
 { id: 'quiz-results',    label: 'My Quiz Results'     },
 { id: 'notifications',   label: 'Notifications'       },
 { id: 'profile',         label: 'Update Profile'      },
 { id: 'resume-builder',  label: 'Resume Builder'      },
 { id: 'logout',          label: 'Logout'              },
];

const JobseekerDashboard = () => {
 const navigate = useNavigate();
 const { logout, user } = useAuth();
 const [activeSection, setActiveSection] = useState('overview');
 const [applications, setApplications] = useState([]);
 const [interviews, setInterviews] = useState([]);
 const [notifications, setNotifications] = useState([]);
 const [profile, setProfile] = useState(null);
 const [loading, setLoading] = useState(false);

 useEffect(() => {
 fetchApplications();
 fetchInterviews();
 fetchNotifications();
 fetchProfile();
 }, []);

 const fetchApplications = async () => {
 try {
 const res = await axiosInstance.get('/applications/applicant/applications');
 setApplications(res.data.data || []);
 } catch (err) {
 console.error('Applications fetch failed:', err.message);
 }
 };

 const fetchInterviews = async () => {
 try {
 const res = await axiosInstance.get('/interviews/candidate/interviews');
 setInterviews(res.data.data || []);
 } catch (err) {
 console.error('Interviews fetch failed:', err.message);
 }
 };

 const fetchNotifications = async () => {
 try {
 const res = await axiosInstance.get('/notifications');
 setNotifications(res.data.data || []);
 } catch (err) {
 console.error('Notifications fetch failed:', err.message);
 }
 };

 const fetchProfile = async () => {
 try {
 const endpoint = user?.role === 'student' ? '/profile/student' : '/profile/jobseeker';
 const res = await axiosInstance.get(endpoint);
 setProfile(res.data.data);
 } catch (err) {
 // Profile may not exist yet
 }
 };

 const markNotificationRead = async (id) => {
 try {
 await axiosInstance.put(`/notifications/${id}/read`);
 fetchNotifications();
 } catch (err) {
 console.error('Mark read failed:', err.message);
 }
 };

 const handleSidebarClick = (id) => {
 if (id === 'logout') {
 logout();
 navigate('/');
 return;
 }
 if (id === 'jobs') {
 navigate('/jobs');
 return;
 }
 setActiveSection(id);
 };

 const getStatusStyle = (status) => {
 const styles = {
 applied: { background: '#e3f2fd', color: '#1565c0' },
 shortlisted: { background: '#fff3e0', color: '#e65100' },
 selected: { background: '#e8f5e9', color: '#1b5e20' },
 rejected: { background: '#ffebee', color: '#b71c1c' },
 };
 return styles[status] || { background: '#f5f5f5', color: '#333' };
 };

 const unreadCount = notifications.filter((n) => !n.isRead).length;

 return (
 <>
 <Navbar />
 <div style={{ display: 'flex', minHeight: 'calc(100vh - 60px)' }}>
 {/* Sidebar */}
 <aside
 style={{
 background: '#1a1a2e',
 width: '260px',
 minHeight: '100%',
 padding: '24px 16px',
 position: 'fixed',
 top: '60px',
 left: 0,
 bottom: 0,
 overflowY: 'auto',
 zIndex: 50,
 }}
 >
 <div style={{ marginBottom: '24px', padding: '0 8px' }}>
 <p style={{ color: '#a5b4fc', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px' }}>
 {user?.role === 'student' ? 'Student' : 'Job Seeker'} Panel
 </p>
 <p style={{ color: 'white', fontWeight: '700', fontSize: '15px', marginTop: '4px' }}>
 {user?.fullName}
 </p>
 </div>
 <nav>
 {sidebarItems.map((item) => (
 <button
 key={item.id}
 onClick={() => handleSidebarClick(item.id)}
 style={{
 display: 'flex',
 alignItems: 'center',
 gap: '12px',
 width: '100%',
 padding: '12px 16px',
 borderRadius: '10px',
 border: 'none',
 background:
 activeSection === item.id
 ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
 : 'transparent',
 color: activeSection === item.id ? 'white' : '#94a3b8',
 cursor: 'pointer',
 fontWeight: activeSection === item.id ? '700' : '500',
 fontSize: '14px',
 textAlign: 'left',
 marginBottom: '4px',
 transition: 'all 0.2s ease',
 position: 'relative',
 }}
 >
 {item.label}
 {item.id === 'notifications' && unreadCount > 0 && (
 <span
 style={{
 background: '#ff6b6b',
 color: 'white',
 borderRadius: '10px',
 padding: '2px 7px',
 fontSize: '11px',
 fontWeight: '700',
 marginLeft: 'auto',
 }}
 >
 {unreadCount}
 </span>
 )}
 </button>
 ))}
 </nav>
 </aside>

 {/* Main Content */}
 <main style={{ marginLeft: '260px', flex: 1, padding: '30px', background: '#f8f9ff' }}>
 {activeSection === 'overview' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>
 My Dashboard
 </h1>
 <p style={{ color: '#666', marginBottom: '30px' }}>
 Welcome back, {user?.fullName}!
 </p>

 {/* Profile Completion Banner */}
 {!profile && (
 <div style={{
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 borderRadius: '14px', padding: '20px 24px', marginBottom: '24px',
 display: 'flex', justifyContent: 'space-between',
 alignItems: 'center', color: 'white',
 }}>
 <div>
 <h3 style={{ fontWeight: '700', marginBottom: '4px' }}>Complete Your Profile</h3>
 <p style={{ opacity: 0.85, fontSize: '14px' }}>
 A complete profile increases your chances of getting hired by 3x
 </p>
 </div>
 <button
 onClick={() => navigate('/create-profile')}
 style={{
 background: 'white', color: '#667eea', border: 'none',
 padding: '10px 24px', borderRadius: '8px',
 cursor: 'pointer', fontWeight: '700', fontSize: '14px', whiteSpace: 'nowrap',
 }}
 >
 Complete Now
 </button>
 </div>
 )}

 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', marginBottom: '30px' }}>
 {[
 { label: 'Total Applications', value: applications.length, color: '#667eea' },
 { label: 'Shortlisted', value: applications.filter((a) => a.applicationStatus === 'shortlisted').length, color: '#ffc107' },
 { label: 'Interviews', value: interviews.length, color: '#17a2b8' },
 { label: 'Selected', value: applications.filter((a) => a.applicationStatus === 'selected').length, color: '#28a745' },
 ].map((card, i) => (
 <div
 key={i}
 style={{
 background: 'white',
 borderRadius: '14px',
 padding: '24px',
 boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
 borderLeft: `4px solid ${card.color}`,
 }}
 >
 <div style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e' }}>{card.value}</div>
 <div style={{ fontSize: '13px', color: '#666', marginTop: '4px' }}>{card.label}</div>
 </div>
 ))}
 </div>

 {/* Recent Applications */}
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
 <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1a1a2e' }}>Recent Applications</h2>
 <button
 onClick={() => setActiveSection('applications')}
 style={{
 background: 'none',
 border: '1px solid #667eea',
 color: '#667eea',
 padding: '6px 16px',
 borderRadius: '6px',
 cursor: 'pointer',
 fontSize: '13px',
 fontWeight: '600',
 }}
 >
 View All
 </button>
 </div>
 {applications.length === 0 ? (
 <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
 <p>No applications yet.</p>
 <button
 onClick={() => navigate('/jobs')}
 style={{
 marginTop: '12px',
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white',
 border: 'none',
 padding: '10px 24px',
 borderRadius: '8px',
 cursor: 'pointer',
 fontWeight: '600',
 }}
 >
 Browse Jobs
 </button>
 </div>
 ) : (
 <div style={{ overflowX: 'auto' }}>
 <table style={{ width: '100%', borderCollapse: 'collapse' }}>
 <thead>
 <tr style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
 {['Job Title', 'Company', 'Applied Date', 'Status'].map((h) => (
 <th key={h} style={{ padding: '12px 16px', color: 'white', textAlign: 'left', fontSize: '13px', fontWeight: '600' }}>
 {h}
 </th>
 ))}
 </tr>
 </thead>
 <tbody>
 {applications.slice(0, 5).map((app, i) => {
 const ss = getStatusStyle(app.applicationStatus);
 return (
 <tr key={app._id} style={{ background: i % 2 === 0 ? 'white' : '#fafafa' }}>
 <td style={{ padding: '12px 16px', fontWeight: '600', color: '#1a1a2e', fontSize: '14px' }}>
 {app.jobId?.title || 'N/A'}
 </td>
 <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>
 {app.jobId?.companyName || 'N/A'}
 </td>
 <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>
 {formatDate(app.appliedDate)}
 </td>
 <td style={{ padding: '12px 16px' }}>
 <span
 style={{
 ...ss,
 padding: '4px 12px',
 borderRadius: '12px',
 fontSize: '12px',
 fontWeight: '600',
 textTransform: 'capitalize',
 }}
 >
 {app.applicationStatus}
 </span>
 </td>
 </tr>
 );
 })}
 </tbody>
 </table>
 </div>
 )}
 </div>
 </div>
 )}

 {/* ── AI Job Recommendations compact widget (overview only) ── */}
 {activeSection === 'overview' && (
  <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)', marginTop: '24px' }}>
   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
    <div>
     <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1a1a2e', margin: 0 }}>🤖 AI Job Recommendations</h2>
     <p style={{ color: '#666', fontSize: '13px', margin: '4px 0 0' }}>Personalised matches based on your skills &amp; education</p>
    </div>
    <button onClick={() => setActiveSection('recommendations')}
     style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white', border: 'none', padding: '7px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '12px' }}>
     View All →
    </button>
   </div>
   <JobRecommendations compact={true} onViewAll={() => setActiveSection('recommendations')} />
  </div>
 )}

 {activeSection === 'applications' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '24px' }}>
 My Applications
 </h1>
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <ApplicationTracker />
 </div>
 </div>
 )}

 {activeSection === 'interviews' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>
 My Interviews
 </h1>
 <p style={{ color: '#666', marginBottom: '24px', fontSize: '14px' }}>
 Interviews scheduled by recruiters appear here. You also receive an email notification.
 </p>
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <MyInterviews />
 </div>
 </div>
 )}

 {activeSection === 'notifications' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '24px' }}>
 Notifications
 </h1>
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 {notifications.length === 0 ? (
 <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
 <p>No notifications yet.</p>
 </div>
 ) : (
 notifications.map((notif) => (
 <div
 key={notif._id}
 style={{
 padding: '16px',
 borderRadius: '10px',
 marginBottom: '12px',
 background: notif.isRead ? '#fafafa' : '#f0f0ff',
 border: `1px solid ${notif.isRead ? '#e8eaf0' : '#c5cae9'}`,
 display: 'flex',
 justifyContent: 'space-between',
 alignItems: 'flex-start',
 }}
 >
 <div>
 <div style={{ fontWeight: '700', color: '#1a1a2e', marginBottom: '4px', fontSize: '14px' }}>
 {notif.title}
 <span style={{ ...(NOTIF_TYPE_COLORS[notif.type] || NOTIF_TYPE_COLORS.announcement), padding: '2px 9px', borderRadius: '8px', fontSize: '11px', fontWeight: '700', marginLeft: '8px', textTransform: 'capitalize', verticalAlign: 'middle' }}>
 {notif.type || 'announcement'}
 </span>
 {!notif.isRead && (
 <span
 style={{
 background: '#667eea',
 color: 'white',
 borderRadius: '10px',
 padding: '2px 8px',
 fontSize: '11px',
 marginLeft: '8px',
 }}
 >
 New
 </span>
 )}
 </div>
 <div style={{ color: '#666', fontSize: '13px' }}>{notif.message}</div>
 {notif.sentByName && (
 <div style={{ color: '#888', fontSize: '12px', marginTop: '4px' }}>
 From: <strong style={{ color: '#667eea' }}>{notif.sentByName}</strong>
 </div>
 )}
 <div style={{ color: '#999', fontSize: '12px', marginTop: '4px' }}>
 {formatDate(notif.createdAt)}
 </div>
 {notif.link === 'interviews' && (
 <button
 onClick={() => { if (!notif.isRead) markNotificationRead(notif._id); setActiveSection('interviews'); }}
 style={{
 marginTop: '10px',
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 border: 'none',
 color: 'white',
 padding: '7px 16px',
 borderRadius: '6px',
 cursor: 'pointer',
 fontSize: '12px',
 fontWeight: '700',
 }}
 >
 View Interview →
 </button>
 )}
 </div>
 {!notif.isRead && (
 <button
 onClick={() => markNotificationRead(notif._id)}
 style={{
 background: 'none',
 border: '1px solid #667eea',
 color: '#667eea',
 padding: '4px 12px',
 borderRadius: '6px',
 cursor: 'pointer',
 fontSize: '12px',
 fontWeight: '600',
 flexShrink: 0,
 marginLeft: '12px',
 }}
 >
 Mark Read
 </button>
 )}
 </div>
 ))
 )}
 </div>
 </div>
 )}

 {activeSection === 'learning' && (
  <div>
   <LearningSection />
  </div>
 )}

 {activeSection === 'quizzes' && (
  <div>
   <QuizBrowser />
  </div>
 )}

 {activeSection === 'profile' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>
 Update Profile
 </h1>
 <p style={{ color: '#666', marginBottom: '24px', fontSize: '14px' }}>
 All your saved data is pre-filled below. Update any field and click Save Profile.
 </p>
 <div style={{ background: 'white', borderRadius: '14px', padding: '28px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <JobseekerProfileForm />
 </div>
 </div>
 )}

 {activeSection === 'recommendations' && (
  <div>
   <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' }}>AI Job Recommendations</h1>
   <p style={{ color: '#666', marginBottom: '22px', fontSize: '14px' }}>
    Jobs matched to your skills, education and experience using AI scoring.
   </p>
   <JobRecommendations />
  </div>
 )}

 {activeSection === 'chat' && (
  <div>
   <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' }}>Messages</h1>
   <p style={{ color: '#666', marginBottom: '18px', fontSize: '14px' }}>
    Chat directly with recruiters about jobs and opportunities.
   </p>
   <ChatWindow />
  </div>
 )}

 {activeSection === 'quiz-results' && (
  <div>
   <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' }}>My Quiz Results</h1>
   <p style={{ color: '#666', marginBottom: '22px', fontSize: '14px' }}>
    All your quiz attempts, scores and history in one place.
   </p>
   <MyQuizResults />
  </div>
 )}

 {activeSection === 'resume-builder' && (
  <div>
   <ResumeBuilder />
  </div>
 )}
 </main>
 </div>
 <Footer className="footer--dashboard" />
 </>
 );
};

export default JobseekerDashboard;
