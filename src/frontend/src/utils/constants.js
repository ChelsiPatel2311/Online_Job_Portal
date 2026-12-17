const ROLES = {
  STUDENT: 'student',
  JOBSEEKER: 'jobseeker',
  RECRUITER: 'recruiter',
  COORDINATOR: 'coordinator',
  ADMIN: 'admin',
};

const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'internship', 'contract'];

const APPLICATION_STATUS = {
  APPLIED: 'applied',
  SHORTLISTED: 'shortlisted',
  REJECTED: 'rejected',
  SELECTED: 'selected',
};

const INTERVIEW_MODE = {
  ONLINE: 'online',
  OFFLINE: 'offline',
};

const PLACEMENT_STATUS = {
  PLACED: 'placed',
  UNPLACED: 'unplaced',
  IN_PROCESS: 'in-process',
};

export {
  ROLES,
  EMPLOYMENT_TYPES,
  APPLICATION_STATUS,
  INTERVIEW_MODE,
  PLACEMENT_STATUS,
};
