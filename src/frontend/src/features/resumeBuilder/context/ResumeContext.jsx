import { createContext, useContext } from 'react';
import { useResume } from '../hooks/useResume';

const ResumeContext = createContext(null);

export const ResumeProvider = ({ children }) => {
  const resumeHook = useResume();
  return <ResumeContext.Provider value={resumeHook}>{children}</ResumeContext.Provider>;
};

export const useResumeContext = () => {
  const ctx = useContext(ResumeContext);
  if (!ctx) throw new Error('useResumeContext must be used within ResumeProvider');
  return ctx;
};

export default ResumeContext;