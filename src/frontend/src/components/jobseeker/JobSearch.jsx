import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import JobCard from './JobCard';
import JobApply from './JobApply';

const JobSearch = () => {
 const [jobs, setJobs] = useState([]);
 const [filteredJobs, setFilteredJobs] = useState([]);
 const [loading, setLoading] = useState(false);
 const [filters, setFilters] = useState({
 location: '',
 keyword: '',
 salaryMin: 0,
 salaryMax: 100,
 });
 const [selectedJob, setSelectedJob] = useState(null);
 const [applyModalOpen, setApplyModalOpen] = useState(false);

 useEffect(() => {
 fetchJobs();
 }, []);

 useEffect(() => {
 filterJobs();
 }, [filters, jobs]);

 const fetchJobs = async () => {
 try {
 setLoading(true);
 const response = await axiosInstance.get('/jobs');
 setJobs(response.data.data || []);
 } catch (err) {
 console.error('Failed to fetch jobs:', err);
 } finally {
 setLoading(false);
 }
 };

 const filterJobs = () => {
 let filtered = jobs.filter((job) => {
 const matchesLocation = !filters.location || job.location.toLowerCase().includes(filters.location.toLowerCase());
 const matchesKeyword = !filters.keyword || 
 job.title.toLowerCase().includes(filters.keyword.toLowerCase()) ||
 job.companyName.toLowerCase().includes(filters.keyword.toLowerCase()) ||
 (job.requiredSkills && job.requiredSkills.some(skill => skill.toLowerCase().includes(filters.keyword.toLowerCase())));
 
 return matchesLocation && matchesKeyword;
 });

 setFilteredJobs(filtered);
 };

 const handleApplyClick = (job) => {
 setSelectedJob(job);
 setApplyModalOpen(true);
 };

 return (
 <div className="job-container">
 {/* Filters Sidebar */}
 <div className="job-filters">
 <h3 style={{ marginBottom: '20px', fontWeight: '600' }}>Filters</h3>

 <div className="filter-group">
 <h4>Search</h4>
 <input
 type="text"
 placeholder="Job title, company, skills..."
 value={filters.keyword}
 onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
 />
 </div>

 <div className="filter-group">
 <h4>Location</h4>
 <input
 type="text"
 placeholder="Enter location"
 value={filters.location}
 onChange={(e) => setFilters({ ...filters, location: e.target.value })}
 />
 </div>

 <div className="filter-group">
 <h4>Salary Range (LPA)</h4>
 <div style={{ fontSize: '12px', marginBottom: '10px' }}>
 ₹{filters.salaryMin} - ₹{filters.salaryMax}
 </div>
 <input
 type="range"
 min="0"
 max="100"
 value={filters.salaryMax}
 onChange={(e) => setFilters({ ...filters, salaryMax: parseInt(e.target.value) })}
 style={{ width: '100%' }}
 />
 </div>

 <button
 onClick={() => setFilters({ location: '', keyword: '', salaryMin: 0, salaryMax: 100 })}
 style={{
 width: '100%',
 padding: '10px',
 background: '#f0f0f0',
 border: 'none',
 borderRadius: '6px',
 cursor: 'pointer',
 fontWeight: '600',
 }}
 >
 Clear Filters
 </button>
 </div>

 {/* Job Listings */}
 <div className="job-listings">
 {loading ? (
 <div>Loading jobs...</div>
 ) : filteredJobs.length === 0 ? (
 <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
 No jobs found matching your filters.
 </div>
 ) : (
 filteredJobs.map((job) => (
 <JobCard key={job._id} job={job} onApply={handleApplyClick} />
 ))
 )}
 </div>

 {selectedJob && (
 <JobApply
 job={selectedJob}
 isOpen={applyModalOpen}
 onClose={() => setApplyModalOpen(false)}
 onSuccess={() => {
 setApplyModalOpen(false);
 fetchJobs();
 }}
 />
 )}
 </div>
 );
};

export default JobSearch;
