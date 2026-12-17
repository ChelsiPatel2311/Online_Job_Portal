import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';

const JobCard = ({ job, onApply }) => {
 const handleApplyClick = () => {
 onApply(job);
 };

 return (
 <div className="job-card">
 <div className="job-header">
 <h3 className="job-title">{job.title}</h3>
 <span className="job-status">{job.jobStatus}</span>
 </div>
 <p className="job-company">{job.companyName}</p>
 <div className="job-meta">
 <span className="meta-badge"> {job.location}</span>
 <span className="meta-badge"> {job.employmentType}</span>
 {job.salaryRange && (
 <span className="meta-badge"> ₹{job.salaryRange.min}-{job.salaryRange.max} LPA</span>
 )}
 </div>
 <p style={{ color: '#667eea', fontWeight: '600', marginBottom: '10px', fontSize: '14px' }}>
 Skills: {job.requiredSkills && job.requiredSkills.join(', ')}
 </p>
 <p style={{ color: '#666', fontSize: '13px', marginBottom: '15px', height: '40px', overflow: 'hidden' }}>
 {job.description}
 </p>
 <div className="job-footer">
 <span className="job-salary">
 {job.numberOfVacancies} vacancies
 </span>
 <button className="job-apply-btn" onClick={handleApplyClick}>Apply Now</button>
 </div>
 </div>
 );
};

export default JobCard;
