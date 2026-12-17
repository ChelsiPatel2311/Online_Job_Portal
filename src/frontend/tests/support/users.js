/**
 * Demo accounts created by `src/backend/scripts/seedDemoData.js`.
 * Change them here (or point the tests at your own fixtures) — no other file
 * hard-codes credentials.
 */
export const DEMO_PASSWORD = 'Demo@1234';
export const ADMIN_PASSWORD = 'MC@_09';

export const USERS = {
  student: {
    role: 'student',
    email: 'student@college.edu',
    password: DEMO_PASSWORD,
    dashboard: '/jobseeker-dashboard',
    heading: 'My Dashboard',
    sidebarWidth: 260,
  },
  jobseeker: {
    role: 'jobseeker',
    email: 'jobseeker@demo.com',
    password: DEMO_PASSWORD,
    dashboard: '/jobseeker-dashboard',
    heading: 'My Dashboard',
    sidebarWidth: 260,
  },
  recruiter: {
    role: 'recruiter',
    email: 'recruiter@company.com',
    password: DEMO_PASSWORD,
    dashboard: '/recruiter-dashboard',
    heading: 'Recruiter Dashboard',
    sidebarWidth: 240,
  },
  coordinator: {
    role: 'coordinator',
    email: 'coordinator@college.edu',
    password: DEMO_PASSWORD,
    dashboard: '/coordinator-dashboard',
    heading: 'Coordinator Dashboard',
    sidebarWidth: 260,
  },
  admin: {
    role: 'admin',
    email: 'admin@jobportal.com',
    password: ADMIN_PASSWORD,
    dashboard: '/admin-dashboard',
    heading: 'Admin Dashboard',
    sidebarWidth: 260,
    // The admin login form validates a fixed username before calling the API.
    staffUsername: 'MCA_09',
  },
};

/** Staff portal label for each role (the <select> option value). */
export const STAFF_ROLES = {
  admin: 'Admin',
  recruiter: 'Recruiter',
  coordinator: 'Campus Coordinator',
};
