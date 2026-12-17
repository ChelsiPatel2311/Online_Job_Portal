/**
 * seedDemoData.js — idempotent demo dataset for the Job Portal.
 *
 * Run:  node scripts/seedDemoData.js
 *
 * Creates (only if missing — safe to re-run):
 *   • Users for every role + their profiles
 *   • Active job postings from the demo recruiter
 *   • Applications in every status + scheduled interviews
 *   • Notifications, announcements, learning materials, quizzes
 *   • A placement drive, a pending drive request and a complaint
 *
 * Demo logins (password for all demo users: Demo@1234)
 *   admin        admin@jobportal.com      (staff-login user MCA_09 / MC@_09)
 *   recruiter    recruiter@company.com
 *   student      student@college.edu
 *   jobseeker    jobseeker@demo.com
 *   coordinator  coordinator@college.edu
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User              = require('../models/User');
const JobseekerProfile  = require('../models/JobseekerProfile');
const StudentProfile    = require('../models/StudentProfile');
const RecruiterProfile  = require('../models/RecruiterProfile');
const CoordinatorProfile= require('../models/CoordinatorProfile');
const Job               = require('../models/Job');
const Application       = require('../models/Application');
const Interview         = require('../models/Interview');
const Notification      = require('../models/Notification');
const Announcement      = require('../models/Announcement');
const LearningMaterial  = require('../models/LearningMaterial');
const PlacementDrive    = require('../models/PlacementDrive');
const DriveRequest      = require('../models/DriveRequest');
const Complaint          = require('../models/Complaint');
const Quiz              = require('../models/Quiz');

const DEMO_PASSWORD = 'Demo@1234';
const ADMIN_PASSWORD = 'MC@_09';
const RESUME_URL = '/uploads/resumes/sample-resume.html';

const daysFromNow = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

async function ensureUser({ fullName, email, password, role }) {
  let user = await User.findOne({ email }).select('+password');
  if (!user) {
    const salt = await bcrypt.genSalt(12);
    user = await User.create({
      fullName,
      email,
      password: await bcrypt.hash(password, salt),
      role,
      isVerified: true,
      isActive: true,
    });
    console.log(`  + user ${email} (${role})`);
  } else {
    let dirty = false;
    if (!user.isVerified) { user.isVerified = true; dirty = true; }
    if (!user.isActive)   { user.isActive = true;   dirty = true; }
    if (dirty) await user.save();
  }
  return user;
}

async function upsert(Model, filter, update, label) {
  const doc = await Model.findOneAndUpdate(
    filter,
    { $setOnInsert: update },
    { upsert: true, new: false, setDefaultsOnInsert: true }
  );
  if (!doc) console.log(`  + ${label}`);
  return doc;
}

async function main() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/job-portal';
  await mongoose.connect(uri);
  console.log(`Connected: ${uri.replace(/\/\/.*@/, '//***@')}`);

  // ── 1. Users ──────────────────────────────────────────────────────────────
  console.log('Seeding users…');
  const admin       = await ensureUser({ fullName: 'Platform Admin',  email: 'admin@jobportal.com',     password: ADMIN_PASSWORD,  role: 'admin' });
  const recruiter   = await ensureUser({ fullName: 'Priya Sharma',    email: 'recruiter@company.com',   password: DEMO_PASSWORD,   role: 'recruiter' });
  const student     = await ensureUser({ fullName: 'Aarav Patel',     email: 'student@college.edu',     password: DEMO_PASSWORD,   role: 'student' });
  const jobseeker   = await ensureUser({ fullName: 'Riya Deshmukh',   email: 'jobseeker@demo.com',      password: DEMO_PASSWORD,   role: 'jobseeker' });
  const coordinator = await ensureUser({ fullName: 'Dr. Meera Joshi', email: 'coordinator@college.edu', password: DEMO_PASSWORD,   role: 'coordinator' });
  const student2    = await ensureUser({ fullName: 'Kabir Singh',     email: 'student2@college.edu',    password: DEMO_PASSWORD,   role: 'student' });

  // ── 2. Profiles ───────────────────────────────────────────────────────────
  console.log('Seeding profiles…');
  await upsert(RecruiterProfile, { userId: recruiter._id }, {
    userId: recruiter._id,
    fullName: recruiter.fullName,
    email: recruiter.email,
    mobileNumber: '9876543210',
    companyName: 'NovaTech Solutions',
    companyEmail: 'hr@novatech.example',
    companyWebsite: 'https://novatech.example',
    designation: 'Senior HR Manager',
    industryType: 'Information Technology',
    address: 'Ahmedabad, Gujarat',
    headOfficeLocation: 'Ahmedabad, India',
    employeeCount: 1200,
    foundedYear: 2012,
    companyDescription: 'NovaTech builds cloud and data products for global clients.',
    isVerified: true,
    verificationStatus: 'verified',
    totalJobsPosted: 6,
  }, 'recruiter profile');

  await upsert(StudentProfile, { userId: student._id }, {
    userId: student._id,
    contactNumber: '9000000001',
    gender: 'Male',
    city: 'Surat',
    state: 'Gujarat',
    country: 'India',
    collegeName: 'SRIMCA, Uka Tarsadia University',
    course: 'B.Tech',
    branch: 'Computer Science',
    yearOfStudy: 4,
    cgpa: 8.6,
    technicalSkills: ['JavaScript', 'React', 'Node.js', 'SQL'],
    softSkills: ['Communication', 'Teamwork'],
    languagesKnown: ['English', 'Hindi', 'Gujarati'],
    qualifications: [{
      qualification: 'Bachelor',
      courseName: 'B.Tech',
      specialization: 'Computer Science',
      collegeName: 'SRIMCA, Uka Tarsadia University',
      yearOfPassing: 2026,
      cgpa: 8.6,
    }],
    resumeUrl: RESUME_URL,
    workStatus: 'Fresher',
    placementStatus: 'in-process',
    profileCompleted: true,
  }, 'student profile');

  await upsert(StudentProfile, { userId: student2._id }, {
    userId: student2._id,
    contactNumber: '9000000002',
    gender: 'Female',
    city: 'Vadodara',
    state: 'Gujarat',
    country: 'India',
    collegeName: 'SRIMCA, Uka Tarsadia University',
    course: 'MCA',
    branch: 'Information Technology',
    yearOfStudy: 2,
    cgpa: 8.1,
    technicalSkills: ['Python', 'Java', 'MySQL'],
    softSkills: ['Leadership', 'Problem Solving'],
    languagesKnown: ['English', 'Hindi'],
    resumeUrl: RESUME_URL,
    workStatus: 'Fresher',
    placementStatus: 'unplaced',
    profileCompleted: true,
  }, 'student2 profile');

  const student3 = await ensureUser({ fullName: 'Ananya Iyer',     email: 'student3@college.edu',    password: DEMO_PASSWORD,   role: 'student' });
  await upsert(StudentProfile, { userId: student3._id }, {
    userId: student3._id,
    contactNumber: '9000000003',
    gender: 'Female',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    collegeName: 'SRIMCA, Uka Tarsadia University',
    course: 'B.Tech',
    branch: 'Information Technology',
    yearOfStudy: 4,
    cgpa: 8.9,
    technicalSkills: ['Java', 'SQL', 'React'],
    softSkills: ['Communication'],
    languagesKnown: ['English', 'Hindi'],
    resumeUrl: RESUME_URL,
    workStatus: 'Fresher',
    // Counts towards the live "Placements" figure on the home page
    placementStatus: 'placed',
    profileCompleted: true,
  }, 'student3 profile (placed)');

  await upsert(JobseekerProfile, { userId: jobseeker._id }, {
    userId: jobseeker._id,
    contactNumber: '9111111111',
    gender: 'Female',
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    technicalSkills: ['Java', 'Spring Boot', 'AWS', 'Docker'],
    softSkills: ['Communication', 'Adaptability'],
    certifications: ['AWS Certified Solutions Architect'],
    toolsKnown: ['VS Code', 'Git', 'Jira'],
    languagesKnown: ['English', 'Hindi', 'Marathi'],
    qualifications: [{
      qualification: 'Bachelor',
      courseName: 'B.E. Information Technology',
      collegeName: 'Mumbai University',
      yearOfPassing: 2022,
      percentage: 78,
    }],
    experience: [{
      type: 'Full-time',
      companyName: 'Bright Apps Pvt Ltd',
      duration: '2 years',
      role: 'Software Engineer',
      responsibilities: 'Built REST APIs and internal dashboards.',
    }],
    linkedinUrl: 'https://linkedin.com/in/demo-jobseeker',
    resumeUrl: RESUME_URL,
    workStatus: 'Experienced',
    profileCompleted: true,
  }, 'jobseeker profile');

  await upsert(CoordinatorProfile, { userId: coordinator._id }, {
    userId: coordinator._id,
    fullName: coordinator.fullName,
    contactNumber: '9222222222',
    collegeName: 'SRIMCA, Uka Tarsadia University',
    designation: 'Training & Placement Officer',
    department: 'Placement Cell',
    expertise: ['Campus Placements', 'Industry Relations'],
  }, 'coordinator profile');

  // ── 3. Jobs ───────────────────────────────────────────────────────────────
  console.log('Seeding jobs…');
  const jobDefs = [
    { title: 'Frontend Developer (React)', location: 'Ahmedabad', employmentType: 'full-time',
      requiredSkills: ['JavaScript', 'React', 'CSS'], experienceRequired: '0-2 years',
      qualificationRequired: 'B.Tech / BCA / MCA', numberOfVacancies: 5,
      salaryRange: { min: 450000, max: 700000 }, category: ['IT', 'Development'],
      description: 'Build responsive React interfaces for our product suite. You will work with designers and backend engineers to ship features weekly.' },
    { title: 'Backend Developer (Node.js)', location: 'Remote', employmentType: 'full-time',
      requiredSkills: ['Node.js', 'Express', 'MongoDB'], experienceRequired: '1-3 years',
      qualificationRequired: 'B.Tech / MCA', numberOfVacancies: 4,
      salaryRange: { min: 600000, max: 950000 }, category: ['IT', 'Backend'],
      description: 'Design and implement REST APIs, integrate databases and keep services observable and fast.' },
    { title: 'Software Engineering Intern', location: 'Surat', employmentType: 'internship',
      requiredSkills: ['Java', 'Python', 'DSA'], experienceRequired: 'Fresher',
      qualificationRequired: 'B.Tech / MCA (2026 batch)', numberOfVacancies: 10,
      salaryRange: { min: 15000, max: 25000 }, category: ['Internship'],
      description: '6-month paid internship with a stipend, mentorship and a pre-placement offer for top performers.' },
    { title: 'Data Analyst', location: 'Pune', employmentType: 'full-time',
      requiredSkills: ['SQL', 'Python', 'Power BI'], experienceRequired: '1-4 years',
      qualificationRequired: 'B.Tech / B.Sc / MCA', numberOfVacancies: 3,
      salaryRange: { min: 550000, max: 850000 }, category: ['Analytics'],
      description: 'Turn raw data into dashboards and insights that guide product and business decisions.' },
    { title: 'DevOps Engineer', location: 'Bengaluru', employmentType: 'full-time',
      requiredSkills: ['AWS', 'Docker', 'CI/CD'], experienceRequired: '2-5 years',
      qualificationRequired: 'B.Tech / MCA', numberOfVacancies: 2,
      salaryRange: { min: 900000, max: 1400000 }, category: ['IT', 'Infrastructure'],
      description: 'Own CI/CD pipelines, infrastructure as code and production reliability.' },
    { title: 'UI/UX Designer (Contract)', location: 'Remote', employmentType: 'contract',
      requiredSkills: ['Figma', 'Prototyping', 'Design Systems'], experienceRequired: '2+ years',
      qualificationRequired: 'Any degree / diploma in design', numberOfVacancies: 1,
      salaryRange: { min: 50000, max: 80000 }, category: ['Design'],
      description: 'Craft delightful flows and maintain our design system across web and mobile.' },
  ];

  const jobs = [];
  for (const def of jobDefs) {
    let job = await Job.findOne({ recruiterId: recruiter._id, title: def.title });
    if (!job) {
      job = await Job.create({
        ...def,
        recruiterId: recruiter._id,
        companyName: 'NovaTech Solutions',
        jobStatus: 'active',
        applicationDeadline: daysFromNow(21),
        postedDate: daysFromNow(-jobDefs.indexOf(def)),
      });
      console.log(`  + job "${def.title}"`);
    } else if (job.jobStatus !== 'active') {
      job.jobStatus = 'active';
      await job.save();
    }
    jobs.push(job);
  }

  // ── 4. Applications ───────────────────────────────────────────────────────
  console.log('Seeding applications…');
  const appDefs = [
    { job: jobs[0], applicant: student,   status: 'shortlisted', note: 'Strong React fundamentals' },
    { job: jobs[0], applicant: jobseeker, status: 'applied',     note: '' },
    { job: jobs[1], applicant: jobseeker, status: 'selected',    note: 'Excellent API design round' },
    { job: jobs[1], applicant: student2,  status: 'rejected',    note: 'Needs more backend experience' },
    { job: jobs[2], applicant: student,   status: 'applied',     note: '' },
    { job: jobs[2], applicant: student2,  status: 'shortlisted', note: 'Good DSA performance' },
    { job: jobs[3], applicant: student2,  status: 'applied',     note: '' },
    { job: jobs[4], applicant: jobseeker, status: 'rejected',    note: 'Role requires more seniority' },
    { job: jobs[5], applicant: student,   status: 'applied',     note: '' },
  ];

  const applications = [];
  for (const def of appDefs) {
    let app = await Application.findOne({ jobId: def.job._id, applicantId: def.applicant._id });
    if (!app) {
      const history = [{ status: 'applied', note: 'Application submitted', changedAt: daysFromNow(-7) }];
      if (def.status !== 'applied') {
        history.push({ status: def.status, note: def.note, changedAt: daysFromNow(-3) });
      }
      app = await Application.create({
        jobId: def.job._id,
        applicantId: def.applicant._id,
        resumeUrl: RESUME_URL,
        applicationStatus: def.status,
        appliedDate: daysFromNow(-7),
        recruiterNote: def.note,
        statusHistory: history,
      });
      console.log(`  + application ${def.applicant.email} → "${def.job.title}" (${def.status})`);
    }
    applications.push(app);
  }

  // ── 5. Interviews ─────────────────────────────────────────────────────────
  console.log('Seeding interviews…');
  const interviewDefs = [
    {
      app: applications.find(a => a.applicationStatus === 'shortlisted'),
      mode: 'online', date: daysFromNow(3), time: '10:30 AM',
      meetingLink: 'https://meet.google.com/demo-interview-1',
      jobTitle: 'Frontend Developer (React)',
    },
    {
      app: applications.find(a => a.applicationStatus === 'selected'),
      mode: 'offline', date: daysFromNow(5), time: '02:00 PM',
      location: 'NovaTech Solutions, Prahlad Nagar, Ahmedabad',
      jobTitle: 'Backend Developer (Node.js)',
    },
    {
      app: applications.filter(a => a.applicationStatus === 'shortlisted')[1],
      mode: 'online', date: daysFromNow(7), time: '11:00 AM',
      meetingLink: 'https://meet.google.com/demo-interview-3',
      jobTitle: 'Software Engineering Intern',
    },
  ];

  for (const def of interviewDefs) {
    if (!def.app) continue;
    const exists = await Interview.findOne({ applicationId: def.app._id });
    if (exists) continue;

    const job = jobs.find(j => j._id.toString() === def.app.jobId.toString());
    const isStudent = def.app.applicantId.toString() === student._id.toString()
      || def.app.applicantId.toString() === student2._id.toString();

    await Interview.create({
      applicationId: def.app._id,
      recruiterId: recruiter._id,
      candidateId: def.app.applicantId,
      candidateType: isStudent ? 'student' : 'jobseeker',
      jobId: def.app.jobId,
      jobTitle: def.jobTitle || (job ? job.title : ''),
      companyName: 'NovaTech Solutions',
      interviewDate: def.date,
      interviewTime: def.time,
      duration: 45,
      mode: def.mode,
      meetingPlatform: 'Google Meet',
      meetingLink: def.meetingLink,
      location: def.location,
      status: 'scheduled',
      instructions: 'Join 5 minutes early with your resume and photo ID.',
    });
    console.log(`  + interview (${def.mode}) for application ${def.app._id}`);
  }

  // ── 6. Notifications ──────────────────────────────────────────────────────
  console.log('Seeding notifications…');
  const notifDefs = [
    { userId: student._id,   title: 'Application shortlisted', message: 'NovaTech Solutions shortlisted you for Frontend Developer (React).', type: 'application' },
    { userId: student._id,   title: 'Interview scheduled',     message: 'Your interview is scheduled in 3 days at 10:30 AM (online).',      type: 'interview' },
    { userId: jobseeker._id, title: 'Application selected',    message: 'Congratulations! You were selected for Backend Developer (Node.js).', type: 'application' },
    { userId: recruiter._id, title: 'New applications',        message: 'You have new applications waiting for review.',                   type: 'application' },
    { userId: coordinator._id, title: 'Placement drive request', message: 'NovaTech Solutions requested a campus drive. Please review.',   type: 'announcement' },
    { userId: admin._id,     title: 'Welcome aboard',          message: 'Admin console ready — manage users, recruiters and reports.',      type: 'announcement' },
  ];
  for (const n of notifDefs) {
    await upsert(Notification, { userId: n.userId, title: n.title }, { ...n, isRead: false }, `notification "${n.title}"`);
  }

  // ── 7. Announcements ──────────────────────────────────────────────────────
  console.log('Seeding announcements…');
  const annDefs = [
    { title: 'Campus Drive Season — Autumn 2026',
      description: 'Registration for the autumn placement season is open. Students must complete their profile before applying to any drive.',
      recipients: ['student', 'all'] },
    { title: 'Resume Workshop this Friday',
      description: 'A 90-minute resume building workshop runs this Friday at 4 PM in the main auditorium. Bring your drafts for live review.',
      recipients: ['student', 'jobseeker', 'all'] },
    { title: 'Recruiter verification now faster',
      description: 'New recruiter accounts are verified within 24 hours. Keep your company documentation ready while registering.',
      recipients: ['recruiter', 'all'] },
  ];
  for (const a of annDefs) {
    await upsert(Announcement, { adminId: admin._id, title: a.title },
      { ...a, adminId: admin._id, isActive: true }, `announcement "${a.title}"`);
  }

  // ── 8. Learning materials ─────────────────────────────────────────────────
  console.log('Seeding learning materials…');
  const materialDefs = [
    { title: 'React Fundamentals — Complete Guide', category: 'Programming', contentType: 'video',
      description: 'Components, props, state and hooks explained with hands-on examples.',
      videoUrl: 'https://www.youtube.com/watch?v=Ke90Tje7VS0', difficulty: 'beginner',
      tags: ['react', 'javascript', 'frontend'] },
    { title: 'SQL for Data Interviews', category: 'Programming', contentType: 'article',
      description: 'Joins, window queries and the ten SQL questions asked most often in interviews.',
      siteUrl: 'https://sqlbolt.com/', difficulty: 'intermediate',
      tags: ['sql', 'database', 'interview'] },
    { title: 'Aptitude — Quantitative Cheat Sheet', category: 'Aptitude', contentType: 'pdf',
      description: 'Speed, time, profit & loss, permutations and data interpretation formulas in one place.',
      pdfUrl: '', difficulty: 'beginner', tags: ['aptitude', 'placement'] },
    { title: 'Cracking the HR Interview', category: 'Soft Skills', contentType: 'video',
      description: 'How to answer "tell me about yourself", salary questions and behavioural rounds.',
      videoUrl: 'https://www.youtube.com/watch?v=Ji4fjrCkYWg', difficulty: 'beginner',
      tags: ['communication', 'interview', 'hr'] },
  ];
  for (const m of materialDefs) {
    await upsert(LearningMaterial, { title: m.title }, {
      ...m,
      uploadedBy: admin._id,
      resourceLinks: [],
      isActive: true,
      viewCount: Math.floor(Math.random() * 400) + 40,
    }, `material "${m.title}"`);
  }

  // ── 9. Quizzes ────────────────────────────────────────────────────────────
  console.log('Seeding quizzes…');
  const quizDefs = [
    {
      title: 'JavaScript & React Basics', category: 'Programming', difficulty: 'beginner',
      description: 'Check your understanding of core JS and React concepts.',
      timeLimit: 10,
      questions: [
        { question: 'Which hook is used for side effects in React?',
          options: [{ text: 'useEffect' }, { text: 'useMemo' }, { text: 'useRef' }, { text: 'useCallback' }],
          correctAnswer: 0, explanation: 'useEffect runs side effects after render.' },
        { question: 'What does useState return?',
          options: [{ text: 'An object with value and setter' }, { text: 'An array with current value and setter' }, { text: 'Only the current value' }, { text: 'A promise' }],
          correctAnswer: 1, explanation: 'useState returns [value, setValue].' },
        { question: 'Which of these is NOT a valid JavaScript type?',
          options: [{ text: 'symbol' }, { text: 'undefined' }, { text: 'float' }, { text: 'bigint' }],
          correctAnswer: 2, explanation: 'There is no float type — numbers are Number.' },
      ],
    },
    {
      title: 'Placement Aptitude Warm-up', category: 'Aptitude', difficulty: 'intermediate',
      description: 'Quick quantitative aptitude drill for placement rounds.',
      timeLimit: 8,
      questions: [
        { question: 'If a train travels 180 km in 3 hours, its speed is:',
          options: [{ text: '40 km/h' }, { text: '50 km/h' }, { text: '60 km/h' }, { text: '70 km/h' }],
          correctAnswer: 2, explanation: 'Speed = 180 / 3 = 60 km/h.' },
        { question: 'A 20% discount on ₹1500 equals:',
          options: [{ text: '₹250' }, { text: '₹300' }, { text: '₹350' }, { text: '₹400' }],
          correctAnswer: 1, explanation: '20% of 1500 = 300.' },
        { question: 'Next number in the series 2, 6, 12, 20, ?',
          options: [{ text: '28' }, { text: '30' }, { text: '32' }, { text: '36' }],
          correctAnswer: 1, explanation: 'Differences are 4, 6, 8, 10 → 30.' },
      ],
    },
  ];
  for (const q of quizDefs) {
    await upsert(Quiz, { title: q.title }, { ...q, createdBy: admin._id, isActive: true }, `quiz "${q.title}"`);
  }

  // ── 10. Campus placement data ─────────────────────────────────────────────
  console.log('Seeding placement data…');
  await upsert(PlacementDrive, { coordinatorId: coordinator._id, companyName: 'NovaTech Solutions' }, {
    coordinatorId: coordinator._id,
    companyName: 'NovaTech Solutions',
    driveDate: daysFromNow(10),
    venue: 'Main Auditorium, SRIMCA',
    eligibleBranches: ['CSE', 'IT', 'ECE'],
    minimumCriteria: { cgpa: 7.0, skills: ['JavaScript', 'Java', 'SQL'] },
    numberOfVacancies: 12,
    applicationDeadline: daysFromNow(7),
    selectionProcess: 'Online Test → Technical Interview → HR Round',
    status: 'upcoming',
  }, 'placement drive');

  await upsert(DriveRequest, { recruiterId: recruiter._id, jobTitle: 'Graduate Engineer Trainee' }, {
    recruiterId: recruiter._id,
    companyName: 'NovaTech Solutions',
    companyEmail: 'hr@novatech.example',
    companyWebsite: 'https://novatech.example',
    industryType: 'Information Technology',
    jobTitle: 'Graduate Engineer Trainee',
    jobDescription: '12-month GET program with rotation across frontend, backend and QA teams.',
    numberOfVacancies: 12,
    eligibleBranches: ['CSE', 'IT', 'ECE'],
    minimumCgpa: 7.0,
    requiredSkills: ['Java', 'JavaScript', 'SQL'],
    proposedDate: daysFromNow(14),
    venue: 'Placement Cell, SRIMCA',
    selectionProcess: 'Aptitude → Technical → HR',
    salaryPackage: '6.5 LPA',
    status: 'pending',
  }, 'drive request');

  await upsert(Complaint, { userId: jobseeker._id, title: 'Resume upload fails for large files' }, {
    userId: jobseeker._id,
    title: 'Resume upload fails for large files',
    description: 'Uploading a 4.8 MB resume shows an error even though the limit is 5 MB.',
    category: 'Technical',
    status: 'open',
  }, 'complaint');

  // ── Summary ───────────────────────────────────────────────────────────────
  const counts = {
    users: await User.countDocuments(),
    jobs: await Job.countDocuments({ jobStatus: 'active' }),
    applications: await Application.countDocuments(),
    interviews: await Interview.countDocuments(),
    notifications: await Notification.countDocuments(),
    announcements: await Announcement.countDocuments(),
    learningMaterials: await LearningMaterial.countDocuments(),
    quizzes: await Quiz.countDocuments(),
    placementDrives: await PlacementDrive.countDocuments(),
    driveRequests: await DriveRequest.countDocuments(),
  };
  console.log('\n✅ Demo data ready:');
  console.log(counts);
  console.log(`
Demo logins (password: ${DEMO_PASSWORD}):
  recruiter    recruiter@company.com
  student      student@college.edu
  jobseeker    jobseeker@demo.com
  coordinator  coordinator@college.edu
  admin        staff-login → username MCA_09 / password ${ADMIN_PASSWORD}
`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
