import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import JobPostForm from '../components/recruiter/JobPostForm';
import CandidateList from '../components/recruiter/CandidateList';
import InterviewSchedule from '../components/recruiter/InterviewSchedule';
import SendNotification from '../components/recruiter/SendNotification';
import SendDriveRequest from '../components/recruiter/SendDriveRequest';
import CampusNotifications from '../components/recruiter/CampusNotifications';
import RecruiterProfileForm from '../components/recruiter/RecruiterProfileForm';
import PlacementStats from '../components/recruiter/PlacementStats';
import ChatWindow from '../components/chat/ChatWindow';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../hooks/useAuth';
import { formatDate } from '../utils/helpers';

const sidebarItems = [
  { id: 'overview',             label: 'Dashboard'            },
  { id: 'post-job',             label: 'Post Job'             },
  { id: 'company-request',      label: 'Company Drive Request'},
  { id: 'campus-notifications', label: 'Campus Notifications' },
  { id: 'candidates',           label: 'Candidates'           },
  { id: 'placement-stats',      label: 'Placement Stats'      },
  { id: 'chat',                 label: 'Messages 💬'          },
  { id: 'interviews',           label: 'Interviews'           },
  { id: 'my-notifications',     label: 'Notifications'        },
  { id: 'send-notification',    label: 'Send Notification'    },
  { id: 'profile',              label: 'Update Profile'       },
  { id: 'logout',               label: 'Logout'               },
];

const RecruiterDashboard = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const [activeSection, setActiveSection] = useState('overview');
  const [stats,         setStats]         = useState({ totalJobs: 0, totalApplications: 0 });
  const [jobs,          setJobs]          = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [scheduleRequest, setScheduleRequest] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount,   setUnreadCount]   = useState(0);
  // Job renewal (deadline passed, vacancy not fully filled)
  const [renewTarget, setRenewTarget] = useState(null); // job being renewed
  const [renewDate,   setRenewDate]   = useState('');
  const [renewBusy,   setRenewBusy]   = useState(false);
  const [renewError,  setRenewError]  = useState('');

  useEffect(() => {
    fetchDashboard();
    fetchJobs();
    fetchNotifications();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await axiosInstance.get('/recruiter/dashboard');
      setStats(res.data.data || {});
    } catch { }
  };

  const fetchJobs = async () => {
    try {
      const res = await axiosInstance.get('/jobs/recruiter/jobs');
      setJobs(res.data.data || []);
    } catch { }
  };

  const fetchNotifications = async () => {
    try {
      const res  = await axiosInstance.get('/notifications');
      const data = res.data.data || [];
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.isRead).length);
    } catch { }
  };

  const markAllRead = async () => {
    try {
      await axiosInstance.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch { }
  };

  const handleSidebarClick = (id) => {
    if (id === 'logout') { logout(); navigate('/staff-login'); return; }
    if (id === 'my-notifications') fetchNotifications();
    setActiveSection(id);
  };

  const handleScheduleInterview = (request) => {
    setScheduleRequest(request);
    setActiveSection('interviews');
  };

  const openRenewModal = (job) => {
    setRenewTarget(job);
    setRenewDate('');
    setRenewError('');
  };

  const handleRenew = async () => {
    if (!renewDate) { setRenewError('Please choose a new last date.'); return; }
    setRenewBusy(true); setRenewError('');
    try {
      await axiosInstance.post(`/jobs/${renewTarget._id}/renew`, { applicationDeadline: renewDate });
      setRenewTarget(null);
      fetchJobs();
    } catch (err) {
      setRenewError(err.response?.data?.message || 'Failed to renew the job. Please try again.');
    } finally {
      setRenewBusy(false);
    }
  };

  const statusBadge = (status) => {
    const s = {
      active:  { bg: '#e8f5e9', color: '#1b5e20' },
      pending: { bg: '#fff3e0', color: '#e65100' },
      expired: { bg: '#ffebee', color: '#b71c1c' },
    }[status] || { bg: '#f5f5f5', color: '#333' };
    return (
      <span style={{ ...s, padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600', textTransform: 'capitalize' }}>
        {status}
      </span>
    );
  };

  const card = { background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' };

  return (
    <>
      <Navbar />
      <div style={{ display: 'flex', minHeight: 'calc(100vh - 60px)' }}>

        <aside style={{
          background: '#1a1a2e', width: '240px', minHeight: '100%',
          padding: '24px 14px', position: 'fixed', top: '60px',
          left: 0, bottom: 0, overflowY: 'auto', zIndex: 50,
        }}>
          <div style={{ marginBottom: '24px', padding: '0 8px' }}>
            <p style={{ color: '#a5b4fc', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', margin: 0 }}>
              Recruiter Panel
            </p>
            <p style={{ color: 'white', fontWeight: '700', fontSize: '15px', marginTop: '6px', marginBottom: 0 }}>
              {user?.fullName || 'Recruiter'}
            </p>
          </div>
          <nav>
            {sidebarItems.map(item => (
              <button
                key={item.id}
                onClick={() => handleSidebarClick(item.id)}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  width: '100%', padding: '11px 14px', borderRadius: '10px', border: 'none',
                  background: activeSection === item.id
                    ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                    : 'transparent',
                  color: activeSection === item.id ? 'white' : '#94a3b8',
                  cursor: 'pointer',
                  fontWeight: activeSection === item.id ? '700' : '500',
                  fontSize: '13px', textAlign: 'left', marginBottom: '3px',
                  transition: 'all 0.2s ease',
                }}
              >
                <span>{item.label}</span>
                {item.id === 'my-notifications' && unreadCount > 0 && (
                  <span style={{ background: '#ff6b6b', color: 'white', borderRadius: '10px', padding: '2px 7px', fontSize: '11px', fontWeight: '700' }}>
                    {unreadCount}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        <main style={{ marginLeft: '240px', flex: 1, padding: '28px', background: '#f8f9ff', minHeight: 'calc(100vh - 60px)' }}>

          {activeSection === 'overview' && (
            <div>
              <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' }}>Recruiter Dashboard</h1>
              <p style={{ color: '#666', marginBottom: '28px', fontSize: '14px' }}>Welcome back, {user?.fullName}!</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '18px', marginBottom: '28px' }}>
                {[
                  { label: 'Posted Jobs',        value: jobs.length,                                         color: '#667eea' },
                  { label: 'Total Applications', value: stats.totalApplications || 0,                        color: '#764ba2' },
                  { label: 'Active Jobs',         value: jobs.filter(j => j.jobStatus === 'active').length,  color: '#28a745' },
                  { label: 'Pending Review',      value: jobs.filter(j => j.jobStatus === 'pending').length, color: '#ffc107' },
                ].map((c, i) => (
                  <div key={i} style={{ ...card, borderLeft: `4px solid ${c.color}` }}>
                    <div style={{ fontSize: '30px', fontWeight: '800', color: '#1a1a2e', marginBottom: '4px' }}>{c.value}</div>
                    <div style={{ fontSize: '13px', color: '#666', fontWeight: '600' }}>{c.label}</div>
                  </div>
                ))}
              </div>
              <div style={card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                  <h2 style={{ fontSize: '17px', fontWeight: '700', color: '#1a1a2e', margin: 0 }}>Recent Job Postings</h2>
                  <button onClick={() => setActiveSection('post-job')} style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>
                    + Post New Job
                  </button>
                </div>
                {jobs.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>No jobs posted yet.</div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)' }}>
                          {['Job Title','Location','Type','Vacancies','Filled','Deadline','Status','Actions'].map(h => (
                            <th key={h} style={{ padding: '11px 14px', color: 'white', textAlign: 'left', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap' }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {jobs.map((job, i) => (
                          <tr key={job._id} style={{ background: i % 2 === 0 ? 'white' : '#fafafa' }}>
                            <td style={{ padding: '11px 14px', fontWeight: '600', color: '#1a1a2e', fontSize: '13px' }}>{job.title}</td>
                            <td style={{ padding: '11px 14px', color: '#666', fontSize: '13px' }}>{job.location}</td>
                            <td style={{ padding: '11px 14px', color: '#666', fontSize: '13px', textTransform: 'capitalize' }}>{job.employmentType}</td>
                            <td style={{ padding: '11px 14px', color: '#666', fontSize: '13px' }}>{job.numberOfVacancies}</td>
                            <td style={{ padding: '11px 14px', color: '#666', fontSize: '13px' }}>
                              {job.filledCount ?? 0}/{job.numberOfVacancies}
                              {job.needsRenewal && (
                                <span style={{ marginLeft: '6px', background: '#ffebee', color: '#b71c1c', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: '700' }}>
                                  vacancy pending
                                </span>
                              )}
                            </td>
                            <td style={{ padding: '11px 14px', color: '#666', fontSize: '13px' }}>{formatDate(job.applicationDeadline)}</td>
                            <td style={{ padding: '11px 14px' }}>{statusBadge(job.jobStatus)}</td>
                            <td style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>
                              <button onClick={() => { setSelectedJobId(job._id); setActiveSection('candidates'); }} style={{ background: '#667eea', color: 'white', border: 'none', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                                View Applicants
                              </button>
                              {job.needsRenewal && (
                                <button onClick={() => openRenewModal(job)} style={{ background: '#e53935', color: 'white', border: 'none', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', marginLeft: '8px' }}>
                                  ↻ Renew
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'post-job' && (
            <div>
              <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', marginBottom: '22px' }}>Post a New Job</h1>
              <JobPostForm onSuccess={() => { fetchJobs(); setActiveSection('overview'); }} />
            </div>
          )}

          {activeSection === 'company-request' && (
            <div>
              <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' }}>Company Drive Request</h1>
              <p style={{ color: '#666', marginBottom: '22px', fontSize: '14px' }}>
                Send a campus placement drive request to the Campus Coordinator. Once approved, a placement drive is created automatically and you will be notified by email.
              </p>
              <div style={card}><SendDriveRequest /></div>
            </div>
          )}

          {activeSection === 'campus-notifications' && (
            <div>
              <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' }}>Campus Notifications</h1>
              <p style={{ color: '#666', marginBottom: '22px', fontSize: '14px' }}>
                Send a notification directly to the Campus Coordinator. They will receive it in their dashboard and via email instantly.
              </p>
              <div style={{ ...card, maxWidth: '680px' }}>
                <CampusNotifications />
              </div>
            </div>
          )}

          {activeSection === 'candidates' && (
            <div>
              <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', marginBottom: '22px' }}>Candidate Management</h1>
              <div style={{ ...card, marginBottom: '18px' }}>
                <label style={{ fontWeight: '600', marginRight: '12px', fontSize: '14px' }}>Select Job:</label>
                <select value={selectedJobId} onChange={e => setSelectedJobId(e.target.value)} style={{ border: '2px solid #e1e4e8', borderRadius: '8px', padding: '8px 14px', fontSize: '14px', outline: 'none', minWidth: '250px' }}>
                  <option value="">-- Select a Job --</option>
                  {jobs.map(job => (
                    <option key={job._id} value={job._id}>{job.title} — {job.companyName}</option>
                  ))}
                </select>
              </div>
              {selectedJobId ? (
                <div style={card}><CandidateList jobId={selectedJobId} job={jobs.find(j => j._id === selectedJobId)} onScheduleInterview={handleScheduleInterview} /></div>
              ) : (
                <div style={{ ...card, textAlign: 'center', padding: '60px', color: '#999' }}>Select a job to view its applicants</div>
              )}
            </div>
          )}

          {activeSection === 'placement-stats' && (
            <div>
              <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' }}>Placement Stats</h1>
              <p style={{ color: '#666', marginBottom: '22px', fontSize: '14px' }}>
                Aggregate hiring funnel, per-job breakdown, and placed candidates across all your job postings.
              </p>
              <div style={card}><PlacementStats /></div>
            </div>
          )}

          {activeSection === 'interviews' && (            <div>
              <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', marginBottom: '22px' }}>Interview Scheduling</h1>
              <div style={card}><InterviewSchedule scheduleRequest={scheduleRequest} onRequestHandled={() => setScheduleRequest(null)} /></div>
            </div>
          )}

          {activeSection === 'my-notifications' && (
            <div>
              <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' }}>Notifications</h1>
              <p style={{ color: '#666', marginBottom: '22px', fontSize: '14px' }}>Drive request approvals, rejections and other updates appear here.</p>
              <div style={card}>
                {notifications.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '60px', color: '#999' }}>
                    <p style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>No notifications yet.</p>
                    <p style={{ fontSize: '13px' }}>Drive request updates will appear here and be sent to your email.</p>
                  </div>
                ) : (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '15px' }}>All Notifications</span>
                        <span style={{ background: '#f0f0ff', color: '#667eea', borderRadius: '10px', padding: '2px 10px', fontSize: '12px', fontWeight: '700' }}>{notifications.length}</span>
                        {unreadCount > 0 && <span style={{ background: '#ff6b6b', color: 'white', borderRadius: '10px', padding: '2px 10px', fontSize: '12px', fontWeight: '700' }}>{unreadCount} unread</span>}
                      </div>
                      {unreadCount > 0 && (
                        <button onClick={markAllRead} style={{ background: 'none', border: '1px solid #667eea', color: '#667eea', padding: '5px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>Mark All Read</button>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {notifications.map(notif => {
                        const isApproved  = notif.title?.toLowerCase().includes('approved');
                        const isRejected  = notif.title?.toLowerCase().includes('rejected');
                        const bc = isApproved ? '#28a745' : isRejected ? '#dc3545' : '#667eea';
                        const bg = isApproved ? '#e8f5e9' : isRejected ? '#ffebee' : notif.isRead ? '#fafafa' : '#f0f0ff';
                        return (
                          <div key={notif._id} style={{ padding: '14px 18px', borderRadius: '12px', background: bg, border: `1px solid ${notif.isRead ? '#e8eaf0' : bc + '50'}`, borderLeft: `4px solid ${bc}` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <span style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>{notif.title}</span>
                                {!notif.isRead && <span style={{ background: '#667eea', color: 'white', borderRadius: '8px', padding: '2px 7px', fontSize: '10px', fontWeight: '700' }}>New</span>}
                                {isApproved && <span style={{ background: '#28a745', color: 'white', borderRadius: '8px', padding: '2px 7px', fontSize: '10px', fontWeight: '700' }}>Approved</span>}
                                {isRejected && <span style={{ background: '#dc3545', color: 'white', borderRadius: '8px', padding: '2px 7px', fontSize: '10px', fontWeight: '700' }}>Rejected</span>}
                              </div>
                              <span style={{ color: '#999', fontSize: '11px', whiteSpace: 'nowrap', marginLeft: '10px' }}>
                                {new Date(notif.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <div style={{ color: '#444', fontSize: '13px', lineHeight: '1.6', marginBottom: '6px' }}>{notif.message}</div>
                            <span style={{ background: '#f0f0f0', color: '#666', borderRadius: '6px', padding: '2px 8px', fontSize: '11px', fontWeight: '600', textTransform: 'capitalize' }}>{notif.type || 'announcement'}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'send-notification' && (
            <div>
              <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' }}>Send Notification</h1>
              <p style={{ color: '#666', marginBottom: '22px', fontSize: '14px' }}>Send notifications to candidates who applied for your jobs.</p>
              <div style={{ ...card, maxWidth: '620px' }}>
                <SendNotification isOpen={true} onClose={() => setActiveSection('overview')} onSuccess={() => setActiveSection('overview')} inline={true} />
              </div>
            </div>
          )}

          {activeSection === 'chat' && (
            <div>
              <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' }}>Messages</h1>
              <p style={{ color: '#666', marginBottom: '18px', fontSize: '14px' }}>
                Chat directly with candidates about job openings and interviews.
              </p>
              <ChatWindow />
            </div>
          )}

          {activeSection === 'profile' && (
            <div>
              <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', marginBottom: '22px' }}>Update Profile</h1>
              <div style={card}><RecruiterProfileForm /></div>
            </div>
          )}

        </main>
      </div>

      {renewTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: '#fff', borderRadius: '16px', maxWidth: '460px', width: '92%', padding: '26px' }}>
            <h3 style={{ margin: '0 0 6px', fontSize: '17px', fontWeight: '800', color: '#1a1a2e' }}>↻ Renew Job — Set New Last Date</h3>
            <p style={{ color: '#666', fontSize: '13px', marginBottom: '16px' }}>
              <strong>{renewTarget.title}</strong> expired on {formatDate(renewTarget.applicationDeadline)} with{' '}
              {renewTarget.filledCount ?? 0} of {renewTarget.numberOfVacancies} vacancies filled.
              Set a new application deadline so candidates can apply again.
            </p>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#333', marginBottom: '6px' }}>
              New application deadline *
            </label>
            <input
              type="date"
              value={renewDate}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setRenewDate(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }}
            />
            {renewError && (
              <div style={{ background: '#ffebee', color: '#c62828', padding: '8px 12px', borderRadius: '6px', marginTop: '12px', fontSize: '13px' }}>{renewError}</div>
            )}
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button onClick={() => setRenewTarget(null)} style={{ background: '#f1f1f1', color: '#333', border: 'none', padding: '9px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>
                Cancel
              </button>
              <button onClick={handleRenew} disabled={renewBusy} style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white', border: 'none', padding: '9px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '13px', opacity: renewBusy ? 0.6 : 1 }}>
                {renewBusy ? 'Renewing…' : 'Renew with This Date'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer className="footer--dashboard" style={{ '--dashboard-sidebar': '240px' }} />
    </>
  );
};

export default RecruiterDashboard;
