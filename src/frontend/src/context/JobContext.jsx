import React, { createContext, useState } from 'react';

export const JobContext = createContext();

export const JobProvider = ({ children }) => {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [filters, setFilters] = useState({
    department: '',
    cgpa: [0, 10],
    location: '',
    salaryRange: [0, 100],
  });

  return (
    <JobContext.Provider
      value={{
        jobs,
        setJobs,
        selectedJob,
        setSelectedJob,
        filters,
        setFilters,
      }}
    >
      {children}
    </JobContext.Provider>
  );
};
