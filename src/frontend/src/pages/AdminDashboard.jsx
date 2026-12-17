import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ManageUsers from '../components/admin/ManageUsers';
import ManageRecruiters from '../components/admin/ManageRecruiters';
import ManageCompanies from '../components/admin/ManageCompanies';
import GenerateReport from '../components/admin/GenerateReport';
import Announcements from '../components/admin/Announcements';
import Complaints from '../components/admin/Complaints';
import ManageStudents from '../components/coordinator/ManageStudents';
import ManageLearningMaterials from '../components/admin/ManageLearningMaterials';
import PlacementMonitor from '../components/admin/PlacementMonitor';
import ManageQuizzes from '../components/admin/ManageQuizzes';
import InterviewMonitor from '../components/common/InterviewMonitor';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../hooks/useAuth';

const sidebarItems = [
 { id: 'overview',   label: 'Admin Dashboard',    icon: '' },
 { id: 'users',      label: 'Manage Users',        icon: '' },
 { id: 'students',   label: 'Manage Students',     icon: '' },
 { id: 'recruiters', label: 'Manage Recruiters',   icon: '' },
 { id: 'companies',  label: 'Manage Companies',    icon: '' },
 { id: 'learning',   label: 'Learning Materials',  icon: '' },
 { id: 'quizzes',   label: 'Manage Quizzes',      icon: '' },
 { id: 'reports',   label: 'Generate Report',     icon: '' },
 { id: 'placement',  label: 'Placement Monitor',   icon: '' },
 { id: 'interviews', label: 'Interview Monitor',   icon: '' },
 { id: 'announcements', label: 'Announcements',    icon: '' },
 { id: 'complaints', label: 'Complaints',          icon: '' },
 { id: 'logout',     label: 'Logout',              icon: '' },
];

const AdminDashboard = () => {
 const navigate = useNavigate();
 const { logout, user } = useAuth();
 const [activeSection, setActiveSection] = useState('overview');
 const [stats, setStats] = useState({});
 const [statsLoading, setStatsLoading] = useState(true);
 const [statsError, setStatsError] = useState('');

 useEffect(() => {
 // Small delay to ensure token is set in localStorage after login redirect
 const timer = setTimeout(() => {
 fetchStats();
 }, 300);
 return () => clearTimeout(timer);
 }, []);

 const fetchStats = async () => {
 try {
 setStatsLoading(true);
 setStatsError('');
 const res = await axiosInstance.get('/admin/stats/dashboard');
 setStats(res.data.data || {});
 } catch (err) {
 console.error('Stats fetch failed:', err.message);
 setStatsError(err.response?.data?.message || 'Failed to load stats');
 } finally {
 setStatsLoading(false);
 }
 };

 const handleSidebarClick = (id) => {
 if (id === 'logout') {
 logout();
 navigate('/staff-login');
 return;
 }
 setActiveSection(id);
 };

 const statCards = [
 { label: 'Total Users', value: stats.totalUsers || 0, color: '#667eea' },
 { label: 'Total Jobs', value: stats.totalJobs || 0, color: '#764ba2' },
 { label: 'Applications', value: stats.totalApplications || 0, color: '#28a745' },
 { label: 'Recruiters', value: stats.totalRecruiters || 0, color: '#ff6b6b' },
 { label: 'Students', value: stats.totalStudents || 0, color: '#ffc107' },
 { label: 'Job Seekers', value: stats.totalJobseekers || 0, color: '#17a2b8' },
 ];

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
 Admin Panel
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
 }}
 >
 <span style={{ fontSize: '18px' }}>{item.icon}</span>
 {item.label}
 </button>
 ))}
 </nav>
 </aside>

 {/* Main Content */}
 <main style={{ marginLeft: '260px', flex: 1, padding: '30px', background: '#f8f9ff' }}>
 {activeSection === 'overview' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>
 Admin Dashboard
 </h1>
 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
 <p style={{ color: '#666', margin: 0 }}>
 Welcome back, {user?.fullName}! Here's an overview of the platform.
 </p>
 <button
 onClick={fetchStats}
 disabled={statsLoading}
 style={{
 background: statsLoading ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white', border: 'none', padding: '8px 20px',
 borderRadius: '8px', cursor: statsLoading ? 'not-allowed' : 'pointer',
 fontWeight: '600', fontSize: '13px',
 }}
 >
 {statsLoading ? 'Loading...' : 'Refresh Stats'}
 </button>
 </div>

 {statsError && (
 <div style={{ background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' }}>
 {statsError} — Make sure you are logged in as Admin with a valid session.
 </div>
 )}

 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
 {statCards.map((card, i) => (
 <div
 key={i}
 style={{
 background: 'white',
 borderRadius: '14px',
 padding: '24px',
 boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
 borderLeft: `4px solid ${card.color}`,
 transition: 'all 0.3s ease',
 }}
 >
 <div style={{ fontSize: statsLoading ? '20px' : '32px', fontWeight: '800', color: statsLoading ? '#ccc' : '#1a1a2e', marginBottom: '4px' }}>
 {statsLoading ? '...' : card.value}
 </div>
 <div style={{ fontSize: '13px', color: '#666', fontWeight: '600' }}>{card.label}</div>
 </div>
 ))}
 </div>

 {/* Quick Actions */}
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1a1a2e', marginBottom: '20px' }}>
 Quick Actions
 </h2>
 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
 {[
 { label: 'Manage Users',     section: 'users',       icon: '' },
 { label: 'Manage Students',  section: 'students',    icon: '' },
 { label: 'Verify Recruiters',section: 'recruiters',  icon: '' },
 { label: 'View Complaints',  section: 'complaints',  icon: '' },
 { label: 'Post Announcement',section: 'announcements',icon: ''},
 { label: 'Learning Materials',section:'learning',    icon: '' },
 { label: 'Generate Report',  section: 'reports',     icon: '' },
 { label: 'Placement Monitor',section: 'placement',   icon: '' },
 ].map((action) => (
 <button
 key={action.section}
 onClick={() => setActiveSection(action.section)}
 style={{
 background: '#f8f9ff',
 border: '1px solid #e8eaf0',
 borderRadius: '10px',
 padding: '16px',
 cursor: 'pointer',
 textAlign: 'center',
 transition: 'all 0.2s ease',
 fontSize: '14px',
 fontWeight: '600',
 color: '#333',
 }}
 >
 <div style={{ fontSize: '24px', marginBottom: '8px' }}>{action.icon}</div>
 {action.label}
 </button>
 ))}
 </div>
 </div>
 </div>
 )}

 {activeSection === 'users' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '24px' }}>
 Manage Users
 </h1>
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <ManageUsers />
 </div>
 </div>
 )}

 {activeSection === 'students' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '24px' }}>
 Manage Students
 </h1>
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <ManageStudents />
 </div>
 </div>
 )}

 {activeSection === 'recruiters' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '24px' }}>
 Manage Recruiters
 </h1>
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <ManageRecruiters />
 </div>
 </div>
 )}

 {activeSection === 'companies' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '24px' }}>
 Manage Companies
 </h1>
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <ManageCompanies />
 </div>
 </div>
 )}

 {activeSection === 'reports' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '24px' }}>
 Generate Reports
 </h1>
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <GenerateReport />
 </div>
 </div>
 )}

 {activeSection === 'learning' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>
   Learning Materials
 </h1>
 <p style={{ color: '#666', marginBottom: '24px', fontSize: '14px' }}>
   Create, edit and manage study materials. Add video URLs, site links and resource links for each material.
 </p>
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
   <ManageLearningMaterials />
 </div>
 </div>
 )}

 {activeSection === 'quizzes' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>
   Manage Quizzes
 </h1>
 <p style={{ color: '#666', marginBottom: '24px', fontSize: '14px' }}>
   Build quizzes with multiple-choice questions, set time limits, link them to learning materials.
 </p>
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
   <ManageQuizzes />
 </div>
 </div>
 )}

 {activeSection === 'placement' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>
   Placement Monitor
 </h1>
 <p style={{ color: '#666', marginBottom: '24px', fontSize: '14px' }}>
   Real-time overview of application pipeline, placement drives, and hiring outcomes.
 </p>
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
   <PlacementMonitor />
 </div>
 </div>
 )}

 {activeSection === 'interviews' && (
 <div>
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <InterviewMonitor
   endpoint="/interviews"
   title="Interview Monitor"
   subtitle="System-wide view of all scheduled interviews with statistics and filters. Read-only — admins cannot modify interview details."
 />
 </div>
 </div>
 )}

 {activeSection === 'announcements' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '24px' }}>
 Announcements
 </h1>
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <Announcements />
 </div>
 </div>
 )}

 {activeSection === 'complaints' && (
 <div>
 <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '24px' }}>
 Complaints
 </h1>
 <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
 <Complaints />
 </div>
 </div>
 )}
 </main>
 </div>
 <Footer className="footer--dashboard" />
 </>
 );
};

export default AdminDashboard;
