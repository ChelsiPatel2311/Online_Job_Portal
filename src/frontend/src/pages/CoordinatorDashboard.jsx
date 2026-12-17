import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ManagePlacement from '../components/coordinator/ManagePlacement';
import ManageStudents from '../components/coordinator/ManageStudents';
import CampusDriveForm from '../components/coordinator/CampusDriveForm';
import CoordinatorProfileForm from '../components/coordinator/CoordinatorProfileForm';
import CompanyRequests from '../components/coordinator/CompanyRequests';
import InterviewMonitor from '../components/common/InterviewMonitor';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../hooks/useAuth';

// ── Inline notification sender ────────────────────────────────────────────────
const CoordNotification = () => {
  const [users,   setUsers]   = useState([]);
  const [selected,setSelected]= useState([]);
  const [title,   setTitle]   = useState('');
  const [message, setMessage] = useState('');
  const [type,    setType]    = useState('announcement');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    // Coordinators are not allowed on /admin — use their own student list.
    axiosInstance.get('/coordinator/students/list', { params: { limit: 50 } })
      .then(res => {
        const list = res.data.data?.students || res.data.data || [];
        setUsers(
          list
            .map(s => s.userId)
            .filter(Boolean)
            .map(u => ({ id: u._id || u.id, fullName: u.fullName, email: u.email, role: 'student' }))
        );
      })
      .catch(() => {});
  }, []);

  const toggle = (id) => setSelected(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!selected.length)          { setError('Select at least one recipient.'); return; }
    if (!title.trim()||!message.trim()) { setError('Title and message are required.'); return; }
    try {
      setLoading(true); setError('');
      await Promise.allSettled(
        selected.map(userId => axiosInstance.post('/recruiter/notification', { userId, title, message, type }))
      );
      setSuccess(`Notification sent to ${selected.length} user${selected.length > 1 ? 's' : ''}!`);
      setTitle(''); setMessage(''); setSelected([]);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send');
    } finally { setLoading(false); }
  };

  const inp = { width:'100%', border:'2px solid #e1e4e8', borderRadius:'8px', padding:'10px 14px', fontSize:'14px', outline:'none', fontFamily:'inherit' };

  return (
    <form onSubmit={handleSend}>
      {error   && <div style={{background:'#ffebee',color:'#c62828',padding:'10px 14px',borderRadius:'8px',marginBottom:'14px',fontSize:'13px'}}>{error}</div>}
      {success && <div style={{background:'#e8f5e9',color:'#1b5e20',padding:'10px 14px',borderRadius:'8px',marginBottom:'14px',fontSize:'13px',fontWeight:'700'}}>✅ {success}</div>}

      <div style={{marginBottom:'16px'}}>
        <label style={{display:'block',fontWeight:'600',marginBottom:'8px',fontSize:'13px'}}>Select Recipients * ({selected.length} selected)</label>
        <div style={{border:'2px solid #e1e4e8',borderRadius:'8px',maxHeight:'180px',overflowY:'auto'}}>
          {users.length === 0
            ? <div style={{padding:'16px',color:'#999',fontSize:'13px',textAlign:'center'}}>No users found</div>
            : users.map((u,i) => (
              <label key={u.id||u._id} style={{display:'flex',alignItems:'center',gap:'10px',padding:'9px 14px',cursor:'pointer',background:selected.includes(u.id||u._id)?'#f0f0ff':i%2===0?'white':'#fafafa',borderBottom:'1px solid #f0f0f0'}}>
                <input type="checkbox" checked={selected.includes(u.id||u._id)} onChange={()=>toggle(u.id||u._id)} style={{width:'15px',height:'15px',accentColor:'#667eea'}} />
                <div style={{flex:1}}>
                  <div style={{fontWeight:'600',fontSize:'13px',color:'#1a1a2e'}}>{u.fullName}</div>
                  <div style={{fontSize:'11px',color:'#999'}}>{u.email} · {u.role}</div>
                </div>
              </label>
            ))
          }
        </div>
      </div>

      <div style={{marginBottom:'14px'}}>
        <label style={{display:'block',fontWeight:'600',marginBottom:'6px',fontSize:'13px'}}>Type</label>
        <select value={type} onChange={e=>setType(e.target.value)} style={inp}>
          <option value="announcement">Announcement</option>
          <option value="interview">Interview</option>
          <option value="application">Application</option>
        </select>
      </div>

      <div style={{marginBottom:'14px'}}>
        <label style={{display:'block',fontWeight:'600',marginBottom:'6px',fontSize:'13px'}}>Title *</label>
        <input type="text" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Notification title" style={inp} onFocus={e=>e.target.style.borderColor='#667eea'} onBlur={e=>e.target.style.borderColor='#e1e4e8'} />
      </div>

      <div style={{marginBottom:'20px'}}>
        <label style={{display:'block',fontWeight:'600',marginBottom:'6px',fontSize:'13px'}}>Message *</label>
        <textarea value={message} onChange={e=>setMessage(e.target.value)} rows="4" placeholder="Write your message..." style={{...inp,resize:'vertical'}} onFocus={e=>e.target.style.borderColor='#667eea'} onBlur={e=>e.target.style.borderColor='#e1e4e8'} />
      </div>

      <button type="submit" disabled={loading} style={{background:loading?'#ccc':'linear-gradient(135deg,#667eea 0%,#764ba2 100%)',color:'white',border:'none',padding:'12px 32px',borderRadius:'8px',fontWeight:'700',fontSize:'15px',cursor:loading?'not-allowed':'pointer'}}>
        {loading ? 'Sending...' : `Send to ${selected.length||0} User${selected.length!==1?'s':''}`}
      </button>
    </form>
  );
};

// ── Sidebar items ─────────────────────────────────────────────────────────────
const sidebarItems = [
  { id: 'overview',              label: 'Dashboard' },
  { id: 'company-requests',      label: 'Company Requests' },
  { id: 'campus-notifications',  label: 'Campus Notifications' },
  
  { id: 'send-notification',     label: 'Send Notification' },
  { id: 'placement',             label: 'Manage Placement' },
  { id: 'create-drive',          label: 'Create Drive' },
  { id: 'students',              label: 'Manage Students' },
  { id: 'interviews',            label: 'Student Interviews' },
  { id: 'profile',               label: 'Update Profile' },
  { id: 'logout',                label: 'Logout' },
];

// ── Main Component ────────────────────────────────────────────────────────────
const CoordinatorDashboard = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const [activeSection,   setActiveSection]   = useState('overview');
  const [drives,          setDrives]          = useState([]);
  const [studentCount,    setStudentCount]    = useState(0);
  const [statsLoading,    setStatsLoading]    = useState(true);
  const [statsError,      setStatsError]      = useState('');
  const [pendingRequests, setPendingRequests] = useState(0);
  const [campusNotifs,    setCampusNotifs]    = useState([]);
  const [campusUnread,    setCampusUnread]    = useState(0);
  const [campusLoading,   setCampusLoading]   = useState(false);
  const [campusFilter,    setCampusFilter]    = useState('all'); // 'all' | 'unread' | 'read'

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDrives();
      fetchStudentCount();
      fetchPendingRequests();
      fetchCampusNotifications();
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const fetchDrives = async () => {
    try {
      setStatsLoading(true);
      setStatsError('');
      const res = await axiosInstance.get('/coordinator/placement-drives');
      setDrives(res.data.data || []);
    } catch (err) {
      setStatsError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchStudentCount = async () => {
    try {
      const res  = await axiosInstance.get('/coordinator/students/list');
      const data = res.data.data;
      setStudentCount(data?.pagination?.total || (Array.isArray(data) ? data.length : 0));
    } catch { /* silent */ }
  };

  const fetchPendingRequests = async () => {
    try {
      const res  = await axiosInstance.get('/drive-requests/all?status=pending');
      const data = res.data.data || [];
      setPendingRequests(data.length);
    } catch { /* silent */ }
  };

  const fetchCampusNotifications = async () => {
    try {
      setCampusLoading(true);
      // Use dedicated campus endpoint — returns only isCampusNotification=true for this coordinator
      const res  = await axiosInstance.get('/notifications/campus');
      const data = res.data.data || [];
      setCampusNotifs(data);
      setCampusUnread(data.filter(n => !n.isRead).length);
    } catch { /* silent */ }
    finally { setCampusLoading(false); }
  };

  const markCampusRead = async (notifId) => {
    try {
      await axiosInstance.put(`/notifications/${notifId}/read`);
      setCampusNotifs(prev => prev.map(n => n._id === notifId ? { ...n, isRead: true } : n));
      setCampusUnread(prev => Math.max(0, prev - 1));
      toast.success('Marked as read');
    } catch { toast.error('Failed to mark as read'); }
  };

  const markAllCampusRead = async () => {
    try {
      const unread = campusNotifs.filter(n => !n.isRead);
      await Promise.allSettled(unread.map(n => axiosInstance.put(`/notifications/${n._id}/read`)));
      setCampusNotifs(prev => prev.map(n => ({ ...n, isRead: true })));
      setCampusUnread(0);
      toast.success(`${unread.length} notification${unread.length !== 1 ? 's' : ''} marked as read`);
    } catch { toast.error('Failed to mark all as read'); }
  };

  const handleSidebarClick = (id) => {
    if (id === 'logout') { logout(); navigate('/staff-login'); return; }
    if (id === 'campus-notifications') fetchCampusNotifications();
    setActiveSection(id);
  };

  const placedCount   = drives.filter(d => d.status === 'completed').length;
  const upcomingCount = drives.filter(d => d.status === 'upcoming').length;
  const ongoingCount  = drives.filter(d => d.status === 'ongoing').length;

  return (
    <>
      <Navbar />
      <div style={{ display: 'flex', minHeight: 'calc(100vh - 60px)' }}>

        {/* ── Sidebar ── */}
        <aside style={{
          background: '#1a1a2e', width: '260px', minHeight: '100%',
          padding: '24px 16px', position: 'fixed', top: '60px',
          left: 0, bottom: 0, overflowY: 'auto', zIndex: 50,
        }}>
          <div style={{ marginBottom: '24px', padding: '0 8px' }}>
            <p style={{ color: '#a5b4fc', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Coordinator Panel
            </p>
            <p style={{ color: 'white', fontWeight: '700', fontSize: '15px', marginTop: '4px' }}>
              {user?.fullName}
            </p>
          </div>
          <nav>
            {sidebarItems.map(item => (
              <button
                key={item.id}
                onClick={() => handleSidebarClick(item.id)}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  width: '100%', padding: '12px 16px', borderRadius: '10px', border: 'none',
                  background: activeSection === item.id
                    ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                    : 'transparent',
                  color: activeSection === item.id ? 'white' : '#94a3b8',
                  cursor: 'pointer', fontWeight: activeSection === item.id ? '700' : '500',
                  fontSize: '14px', textAlign: 'left', marginBottom: '4px',
                  transition: 'all 0.2s ease',
                }}
              >
                <span>{item.label}</span>
                {item.id === 'company-requests' && pendingRequests > 0 && (
                  <span style={{
                    background: '#ff6b6b', color: 'white', borderRadius: '10px',
                    padding: '2px 7px', fontSize: '11px', fontWeight: '700',
                  }}>
                    {pendingRequests}
                  </span>
                )}
                {item.id === 'campus-notifications' && campusUnread > 0 && (
                  <span style={{
                    background: '#667eea', color: 'white', borderRadius: '10px',
                    padding: '2px 7px', fontSize: '11px', fontWeight: '700',
                  }}>
                    {campusUnread}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* ── Main Content ── */}
        <main style={{ marginLeft: '260px', flex: 1, padding: '30px', background: '#f8f9ff' }}>

          {/* Overview */}
          {activeSection === 'overview' && (
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>
                Coordinator Dashboard
              </h1>
              <p style={{ color: '#666', marginBottom: '24px' }}>Welcome back, {user?.fullName}!</p>

              {statsError && (
                <div style={{ background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' }}>
                  {statsError}
                </div>
              )}

              {/* Stat cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                {[
                  { label: 'Total Drives',     value: drives.length,  color: '#667eea' },
                  { label: 'Upcoming Drives',  value: upcomingCount,  color: '#ffc107' },
                  { label: 'Ongoing Drives',   value: ongoingCount,   color: '#17a2b8' },
                  { label: 'Completed Drives', value: placedCount,    color: '#28a745' },
                  { label: 'Total Students',   value: studentCount,   color: '#764ba2' },
                  { label: 'Pending Requests', value: pendingRequests,color: '#ff6b6b' },
                ].map((card, i) => (
                  <div key={i} style={{
                    background: 'white', borderRadius: '14px', padding: '24px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.06)', borderLeft: `4px solid ${card.color}`,
                    cursor: card.label === 'Pending Requests' ? 'pointer' : 'default',
                  }}
                    onClick={() => card.label === 'Pending Requests' && setActiveSection('company-requests')}
                  >
                    <div style={{ fontSize: statsLoading ? '20px' : '32px', fontWeight: '800', color: statsLoading ? '#ccc' : '#1a1a2e', marginBottom: '4px' }}>
                      {statsLoading ? '...' : card.value}
                    </div>
                    <div style={{ fontSize: '13px', color: '#666', fontWeight: '600' }}>{card.label}</div>
                  </div>
                ))}
              </div>

              {/* Recent drives table */}
              <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1a1a2e' }}>Recent Placement Drives</h2>
                  <button onClick={() => setActiveSection('create-drive')} style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white', border: 'none', padding: '8px 20px',
                    borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px',
                  }}>
                    + Create Drive
                  </button>
                </div>
                {drives.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                    <p>No placement drives yet. Create your first drive!</p>
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                          {['Company', 'Drive Date', 'Venue', 'Vacancies', 'Min CGPA', 'Status'].map(h => (
                            <th key={h} style={{ padding: '12px 16px', color: 'white', textAlign: 'left', fontSize: '13px', fontWeight: '600' }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {drives.slice(0, 5).map((drive, i) => {
                          const sc = {
                            upcoming:  { bg: '#fff3e0', color: '#e65100' },
                            ongoing:   { bg: '#e3f2fd', color: '#1565c0' },
                            completed: { bg: '#e8f5e9', color: '#1b5e20' },
                          }[drive.status] || { bg: '#f5f5f5', color: '#333' };
                          return (
                            <tr key={drive._id} style={{ background: i % 2 === 0 ? 'white' : '#fafafa' }}>
                              <td style={{ padding: '12px 16px', fontWeight: '600', color: '#1a1a2e', fontSize: '14px' }}>{drive.companyName}</td>
                              <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>{new Date(drive.driveDate).toLocaleDateString()}</td>
                              <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>{drive.venue}</td>
                              <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>{drive.numberOfVacancies}</td>
                              <td style={{ padding: '12px 16px', color: '#666', fontSize: '13px' }}>{drive.minimumCriteria?.cgpa || 'N/A'}</td>
                              <td style={{ padding: '12px 16px' }}>
                                <span style={{ ...sc, padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600', textTransform: 'capitalize' }}>
                                  {drive.status}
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

          {/* Company Requests */}
          {activeSection === 'company-requests' && (
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>
                Company Drive Requests
              </h1>
              <p style={{ color: '#666', marginBottom: '24px', fontSize: '14px' }}>
                Review campus drive requests sent by recruiters. Approve to auto-create a placement drive.
              </p>
              <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
                <CompanyRequests />
              </div>
            </div>
          )}

          {/* Campus Notifications */}
          {activeSection === 'campus-notifications' && (
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>
                Campus Notifications
              </h1>
              <p style={{ color: '#666', marginBottom: '24px', fontSize: '14px' }}>
                Notifications sent by recruiters. These are also delivered to your email.
              </p>

              <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
                {/* Header + Filters */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '15px' }}>All Notifications</span>
                    <span style={{ background: '#f0f0ff', color: '#667eea', borderRadius: '10px', padding: '2px 10px', fontSize: '12px', fontWeight: '700' }}>
                      {campusNotifs.length}
                    </span>
                    {campusUnread > 0 && (
                      <span style={{ background: '#667eea', color: 'white', borderRadius: '10px', padding: '2px 10px', fontSize: '12px', fontWeight: '700' }}>
                        {campusUnread} unread
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {['all', 'unread', 'read'].map(f => (
                      <button key={f} onClick={() => setCampusFilter(f)} style={{
                        padding: '6px 14px', borderRadius: '16px', border: campusFilter === f ? '2px solid #667eea' : '2px solid #e1e4e8',
                        background: campusFilter === f ? '#f0f0ff' : 'white', color: campusFilter === f ? '#667eea' : '#666',
                        cursor: 'pointer', fontWeight: '600', fontSize: '12px', textTransform: 'capitalize',
                      }}>{f}</button>
                    ))}
                    {campusUnread > 0 && (
                      <button onClick={markAllCampusRead} style={{ background: 'none', border: '1px solid #667eea', color: '#667eea', padding: '6px 14px', borderRadius: '16px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                        Mark All Read
                      </button>
                    )}
                    <button onClick={fetchCampusNotifications} style={{ background: 'none', border: '1px solid #e1e4e8', color: '#666', padding: '6px 14px', borderRadius: '16px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                      Refresh
                    </button>
                  </div>
                </div>

                {/* Content */}
                {campusLoading ? (
                  <div style={{ textAlign: 'center', padding: '60px', color: '#999' }}>
                    <div style={{ fontSize: '24px', marginBottom: '12px' }}>⏳</div>
                    <p>Loading notifications...</p>
                  </div>
                ) : campusNotifs.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '60px', color: '#999', background: '#f8f9ff', borderRadius: '12px', border: '1px dashed #e1e4e8' }}>
                    <div style={{ fontSize: '32px', marginBottom: '12px' }}>🔔</div>
                    <p style={{ fontSize: '16px', fontWeight: '600', marginBottom: '6px' }}>No campus notifications yet.</p>
                    <p style={{ fontSize: '13px' }}>Notifications from recruiters will appear here.</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {campusNotifs
                      .filter(n => campusFilter === 'all' || (campusFilter === 'unread' && !n.isRead) || (campusFilter === 'read' && n.isRead))
                      .map(notif => {
                        const typeColors = {
                          announcement: { bg: '#e3f2fd', color: '#1565c0' },
                          interview:    { bg: '#f3e5f5', color: '#7b1fa2' },
                          application:  { bg: '#fff3e0', color: '#e65100' },
                          urgent:       { bg: '#ffebee', color: '#c62828' },
                        };
                        const tc = typeColors[notif.type] || typeColors.announcement;
                        const bgColor = notif.isRead ? '#fafafa' : '#f0f0ff';

                        return (
                          <div key={notif._id} style={{
                            padding: '16px 20px', borderRadius: '12px', background: bgColor,
                            border: `1px solid ${notif.isRead ? '#e8eaf0' : '#c5cae9'}`,
                            borderLeft: `4px solid ${notif.isRead ? '#e8eaf0' : '#667eea'}`,
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                              <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                                  <span style={{ fontWeight: '800', color: '#1a1a2e', fontSize: '15px' }}>{notif.title}</span>
                                  {!notif.isRead && (
                                    <span style={{ background: '#667eea', color: 'white', borderRadius: '8px', padding: '2px 7px', fontSize: '10px', fontWeight: '700' }}>New</span>
                                  )}
                                  <span style={{ ...tc, padding: '3px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '700', textTransform: 'capitalize' }}>
                                    {notif.type}
                                  </span>
                                </div>
                                <div style={{ color: '#444', fontSize: '13px', lineHeight: '1.7', marginBottom: '8px', whiteSpace: 'pre-line' }}>
                                  {notif.message}
                                </div>
                                <div style={{ fontSize: '11px', color: '#999', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                  <span>From: <strong style={{ color: '#667eea' }}>{notif.sentByName || 'Recruiter'}</strong></span>
                                  <span>{new Date(notif.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                              </div>
                              {!notif.isRead && (
                                <button onClick={() => markCampusRead(notif._id)} style={{ background: 'none', border: '1px solid #667eea', color: '#667eea', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: '600', whiteSpace: 'nowrap', marginLeft: '12px' }}>
                                  Mark Read
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Send Notification */}
          {activeSection === 'send-notification' && (
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>
                Send Notification
              </h1>
              <p style={{ color: '#666', marginBottom: '24px', fontSize: '14px' }}>
                Send notifications to students, job seekers, or recruiters.
              </p>
              <div style={{ background: 'white', borderRadius: '14px', padding: '28px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)', maxWidth: '600px' }}>
                <CoordNotification />
              </div>
            </div>
          )}

          {/* Manage Placement */}
          {activeSection === 'placement' && (
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '24px' }}>
                Manage Placement Drives
              </h1>
              <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
                <ManagePlacement />
              </div>
            </div>
          )}

          {/* Create Drive */}
          {activeSection === 'create-drive' && (
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '24px' }}>
                Create Campus Drive
              </h1>
              <div style={{ background: 'white', borderRadius: '14px', padding: '28px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
                <CampusDriveForm onSuccess={() => { fetchDrives(); setActiveSection('placement'); }} />
              </div>
            </div>
          )}

          {/* Manage Students */}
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

          {/* Student Interviews (read-only) */}
          {activeSection === 'interviews' && (
            <div>
              <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
                <InterviewMonitor
                  endpoint="/interviews/coordinator/interviews"
                  title="Student Interviews"
                  subtitle="Read-only view of interviews scheduled for your college students. You cannot modify interview details."
                />
              </div>
            </div>
          )}

          {/* Update Profile */}
          {activeSection === 'profile' && (
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '24px' }}>
                Update Profile
              </h1>
              <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
                <CoordinatorProfileForm />
              </div>
            </div>
          )}

        </main>
      </div>
      <Footer className="footer--dashboard" />
    </>
  );
};

export default CoordinatorDashboard;

