import React, { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../hooks/useAuth';
import { calculateDaysLeft } from '../utils/helpers';

const JobSearchPage = () => {
 const { isAuthenticated } = useAuth();
 const [jobs, setJobs] = useState([]);
 const [filteredJobs, setFilteredJobs] = useState([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState('');
 const [selectedJob, setSelectedJob] = useState(null);
 const [applyLoading, setApplyLoading] = useState(false);
 const [applySuccess, setApplySuccess] = useState('');
 const [applyError, setApplyError] = useState('');
 const [resumeFile, setResumeFile] = useState(null);
 const [showApplyModal, setShowApplyModal] = useState(false);

 const [filters, setFilters] = useState({
 keyword: '',
 location: '',
 employmentType: '',
 salaryMin: '',
 salaryMax: '',
 });

 useEffect(() => {
 fetchJobs();
 }, []);

 useEffect(() => {
 applyFilters();
 }, [filters, jobs]); // eslint-disable-line react-hooks/exhaustive-deps

 const fetchJobs = async () => {
 try {
 setLoading(true);
 const response = await axiosInstance.get('/jobs?status=active');
 const jobsData = response.data.data?.jobs || response.data.data || [];
 setJobs(jobsData);
 } catch (err) {
 setError('Failed to load jobs. Please try again.');
 } finally {
 setLoading(false);
 }
 };

 const applyFilters = () => {
 let result = [...jobs];
 if (filters.keyword) {
 const kw = filters.keyword.toLowerCase();
 result = result.filter(
 (j) =>
 j.title?.toLowerCase().includes(kw) ||
 j.companyName?.toLowerCase().includes(kw) ||
 j.description?.toLowerCase().includes(kw) ||
 j.requiredSkills?.some((s) => s.toLowerCase().includes(kw))
 );
 }
 if (filters.location) {
 result = result.filter((j) =>
 j.location?.toLowerCase().includes(filters.location.toLowerCase())
 );
 }
 if (filters.employmentType) {
 result = result.filter((j) => j.employmentType === filters.employmentType);
 }
 if (filters.salaryMin) {
 result = result.filter((j) => j.salaryRange?.max >= parseInt(filters.salaryMin));
 }
 if (filters.salaryMax) {
 result = result.filter((j) => j.salaryRange?.min <= parseInt(filters.salaryMax));
 }
 setFilteredJobs(result);
 };

 const handleApply = async () => {
 try {
 setApplyLoading(true);
 setApplyError('');

 // Fetch candidate's stored resume URL from their profile
 let resumeUrl = '';
 try {
 let res;
 try { res = await axiosInstance.get('/profile/jobseeker'); }
 catch { res = await axiosInstance.get('/profile/student'); }
 resumeUrl = res?.data?.data?.resumeUrl || '';
 } catch { /* profile not found */ }

 if (!resumeUrl) {
 setApplyError('No resume found on your profile. Please upload your resume from the Update Profile section first.');
 setApplyLoading(false);
 return;
 }

 await axiosInstance.post('/applications', {
 jobId: selectedJob._id,
 resumeUrl,
 });
 setApplySuccess('Application submitted successfully!');
 setTimeout(() => {
 setShowApplyModal(false);
 setApplySuccess('');
 setResumeFile(null);
 setSelectedJob(null);
 }, 2000);
 } catch (err) {
 setApplyError(err.response?.data?.message || 'Failed to submit application');
 } finally {
 setApplyLoading(false);
 }
 };

 const getTypeColor = (type) => {
 const colors = {
 'full-time': '#28a745',
 'part-time': '#ffc107',
 internship: '#667eea',
 contract: '#ff6b6b',
 };
 return colors[type] || '#666';
 };

 const getDaysLeftColor = (days) => {
 if (days <= 3) return '#dc3545';
 if (days <= 7) return '#ffc107';
 return '#28a745';
 };

 return (
 <>
 <Navbar />
 <main style={{ minHeight: 'calc(100vh - 60px)', background: '#f8f9ff' }}>
 {/* Search Header */}
 <div
 style={{
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 padding: '40px 20px',
 }}
 >
 <div className="container">
 <h1 style={{ color: 'white', fontSize: '28px', fontWeight: '700', marginBottom: '20px' }}>
 Browse Jobs
 </h1>
 <div
 style={{
 display: 'flex',
 gap: '12px',
 flexWrap: 'wrap',
 background: 'white',
 padding: '16px',
 borderRadius: '12px',
 }}
 >
 <input
 type="text"
 placeholder=" Job title, skills, company..."
 value={filters.keyword}
 onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
 style={{
 flex: '2',
 minWidth: '200px',
 border: '2px solid #e1e4e8',
 borderRadius: '8px',
 padding: '10px 14px',
 fontSize: '14px',
 outline: 'none',
 }}
 />
 <input
 type="text"
 placeholder=" Location"
 value={filters.location}
 onChange={(e) => setFilters({ ...filters, location: e.target.value })}
 style={{
 flex: '1',
 minWidth: '150px',
 border: '2px solid #e1e4e8',
 borderRadius: '8px',
 padding: '10px 14px',
 fontSize: '14px',
 outline: 'none',
 }}
 />
 <select
 value={filters.employmentType}
 onChange={(e) => setFilters({ ...filters, employmentType: e.target.value })}
 style={{
 flex: '1',
 minWidth: '150px',
 border: '2px solid #e1e4e8',
 borderRadius: '8px',
 padding: '10px 14px',
 fontSize: '14px',
 outline: 'none',
 }}
 >
 <option value="">All Types</option>
 <option value="full-time">Full-Time</option>
 <option value="part-time">Part-Time</option>
 <option value="internship">Internship</option>
 <option value="contract">Contract</option>
 </select>
 </div>
 </div>
 </div>

 <div className="container" style={{ padding: '30px 20px' }}>
 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
 <p style={{ color: '#666', fontSize: '15px' }}>
 {loading ? 'Loading...' : `${filteredJobs.length} jobs found`}
 </p>
 <button
 onClick={() => setFilters({ keyword: '', location: '', employmentType: '', salaryMin: '', salaryMax: '' })}
 style={{
 background: 'none',
 border: '1px solid #e1e4e8',
 color: '#666',
 padding: '6px 16px',
 borderRadius: '6px',
 cursor: 'pointer',
 fontSize: '13px',
 }}
 >
 Clear Filters
 </button>
 </div>

 {error && (
 <div style={{ background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px' }}>
 {error}
 </div>
 )}

 {loading ? (
 <div style={{ textAlign: 'center', padding: '60px', color: '#999' }}>
 <div className="loader" style={{ margin: '0 auto 16px' }} />
 Loading jobs...
 </div>
 ) : filteredJobs.length === 0 ? (
 <div style={{ textAlign: 'center', padding: '60px', color: '#999' }}>
 <div style={{ fontSize: '48px', marginBottom: '16px' }}></div>
 <h3 style={{ fontSize: '20px', marginBottom: '8px', color: '#333' }}>No jobs found</h3>
 <p>Try adjusting your search filters</p>
 </div>
 ) : (
 <div
 style={{
 display: 'grid',
 gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
 gap: '20px',
 }}
 >
 {filteredJobs.map((job) => {
 const daysLeft = calculateDaysLeft(job.applicationDeadline);
 return (
 <div
 key={job._id}
 style={{
 background: 'white',
 borderRadius: '14px',
 padding: '24px',
 boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
 border: '1px solid #e8eaf0',
 transition: 'all 0.3s ease',
 cursor: 'pointer',
 }}
 onMouseEnter={(e) => {
 e.currentTarget.style.transform = 'translateY(-4px)';
 e.currentTarget.style.boxShadow = '0 12px 32px rgba(102,126,234,0.15)';
 e.currentTarget.style.borderColor = '#667eea';
 }}
 onMouseLeave={(e) => {
 e.currentTarget.style.transform = 'translateY(0)';
 e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.06)';
 e.currentTarget.style.borderColor = '#e8eaf0';
 }}
 >
 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
 <div>
 <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#1a1a2e', marginBottom: '4px' }}>
 {job.title}
 </h3>
 <p style={{ color: '#667eea', fontWeight: '600', fontSize: '14px' }}>
 {job.companyName}
 </p>
 </div>
 <span
 style={{
 background: `${getTypeColor(job.employmentType)}20`,
 color: getTypeColor(job.employmentType),
 border: `1px solid ${getTypeColor(job.employmentType)}40`,
 padding: '4px 10px',
 borderRadius: '12px',
 fontSize: '11px',
 fontWeight: '700',
 textTransform: 'capitalize',
 whiteSpace: 'nowrap',
 }}
 >
 {job.employmentType}
 </span>
 </div>

 <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
 <span style={{ fontSize: '13px', color: '#666' }}> {job.location}</span>
 {job.salaryRange?.min > 0 && (
 <span style={{ fontSize: '13px', color: '#666' }}>
 ₹{job.salaryRange.min}–{job.salaryRange.max} LPA
 </span>
 )}
 <span style={{ fontSize: '13px', color: '#666' }}>
 {job.numberOfVacancies} vacancies
 </span>
 </div>

 {job.requiredSkills?.length > 0 && (
 <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
 {job.requiredSkills.slice(0, 4).map((skill, i) => (
 <span
 key={i}
 style={{
 background: '#f0f0ff',
 color: '#667eea',
 padding: '3px 10px',
 borderRadius: '10px',
 fontSize: '12px',
 fontWeight: '500',
 }}
 >
 {skill}
 </span>
 ))}
 {job.requiredSkills.length > 4 && (
 <span style={{ fontSize: '12px', color: '#999' }}>
 +{job.requiredSkills.length - 4} more
 </span>
 )}
 </div>
 )}

 <div
 style={{
 display: 'flex',
 justifyContent: 'space-between',
 alignItems: 'center',
 paddingTop: '14px',
 borderTop: '1px solid #f0f0f0',
 }}
 >
 <span
 style={{
 fontSize: '12px',
 color: getDaysLeftColor(daysLeft),
 fontWeight: '600',
 }}
 >
 {daysLeft > 0 ? ` ${daysLeft} days left` : ' Expired'}
 </span>
 {isAuthenticated ? (
 <button
 onClick={() => {
 setSelectedJob(job);
 setShowApplyModal(true);
 setApplyError('');
 setApplySuccess('');
 }}
 disabled={daysLeft <= 0}
 style={{
 background:
 daysLeft <= 0
 ? '#ccc'
 : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white',
 border: 'none',
 padding: '8px 20px',
 borderRadius: '8px',
 cursor: daysLeft <= 0 ? 'not-allowed' : 'pointer',
 fontWeight: '600',
 fontSize: '13px',
 }}
 >
 Apply Now
 </button>
 ) : (
 <a
 href="/login"
 style={{
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white',
 padding: '8px 20px',
 borderRadius: '8px',
 fontWeight: '600',
 fontSize: '13px',
 textDecoration: 'none',
 }}
 >
 Login to Apply
 </a>
 )}
 </div>
 </div>
 );
 })}
 </div>
 )}
 </div>
 </main>

 {/* Apply Modal */}
 {showApplyModal && selectedJob && (
 <div
 style={{
 position: 'fixed',
 top: 0,
 left: 0,
 right: 0,
 bottom: 0,
 background: 'rgba(0,0,0,0.6)',
 display: 'flex',
 alignItems: 'center',
 justifyContent: 'center',
 zIndex: 1000,
 padding: '20px',
 }}
 onClick={() => setShowApplyModal(false)}
 >
 <div
 style={{
 background: 'white',
 borderRadius: '16px',
 padding: '32px',
 maxWidth: '480px',
 width: '100%',
 boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
 }}
 onClick={(e) => e.stopPropagation()}
 >
 <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '6px', color: '#1a1a2e' }}>
 Apply for {selectedJob.title}
 </h2>
 <p style={{ color: '#667eea', fontWeight: '600', marginBottom: '24px', fontSize: '14px' }}>
 {selectedJob.companyName}
 </p>

 {applyError && (
 <div style={{ background: '#ffebee', color: '#c62828', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
 {applyError}
 </div>
 )}
 {applySuccess && (
 <div style={{ background: '#e8f5e9', color: '#1b5e20', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
 {applySuccess}
 </div>
 )}

 <div className="form-group">
 <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: '14px' }}>
 Upload Resume * (PDF, DOC, DOCX — Max 5MB)
 </label>
 <input
 type="file"
 accept=".pdf,.doc,.docx"
 onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
 style={{
 width: '100%',
 border: '2px solid #e1e4e8',
 borderRadius: '8px',
 padding: '10px',
 fontSize: '14px',
 }}
 />
 {resumeFile && (
 <p style={{ fontSize: '12px', color: '#28a745', marginTop: '6px' }}>
 {resumeFile.name}
 </p>
 )}
 </div>

 <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
 <button
 onClick={() => setShowApplyModal(false)}
 style={{
 flex: 1,
 padding: '12px',
 background: '#e1e4e8',
 color: '#333',
 border: 'none',
 borderRadius: '8px',
 cursor: 'pointer',
 fontWeight: '600',
 }}
 >
 Cancel
 </button>
 <button
 onClick={handleApply}
 disabled={applyLoading}
 style={{
 flex: 2,
 padding: '12px',
 background: applyLoading ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white',
 border: 'none',
 borderRadius: '8px',
 cursor: applyLoading ? 'not-allowed' : 'pointer',
 fontWeight: '700',
 }}
 >
 {applyLoading ? 'Submitting...' : 'Submit Application'}
 </button>
 </div>
 </div>
 </div>
 )}

 <Footer />
 </>
 );
};

export default JobSearchPage;
