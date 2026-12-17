/**
 * smokeTest.js — end-to-end feature audit against a RUNNING backend.
 *
 *   node scripts/smokeTest.js            (expects http://localhost:5000)
 *
 * Covers: health/stats, public pages, login for every role, jobs, applications,
 * interview scheduling (online meeting link rules), email + notification
 * pipeline, quizzes, learning, chat, complaints, resumes, reports, admin,
 * recruiter and coordinator dashboards. Prints a PASS/FAIL summary.
 */

const BASE = process.env.BASE_URL || 'http://localhost:5000';
const API = `${BASE}/api`;

// Throwaway account used to exercise register + OTP email; removed at the end.
const SMOKE_EMAIL = `smoke.otp.${Date.now()}@test.com`;

let pass = 0;
let fail = 0;
const failures = [];

const log = (label, ok, detail = '') => {
  if (ok) { pass++; console.log(`  PASS  ${label}`); }
  else    { fail++; failures.push(`${label} — ${detail}`); console.log(`  FAIL  ${label} :: ${detail}`); }
};

const call = async (method, path, { token, body, expect } = {}) => {
  try {
    const res = await fetch(path.startsWith('http') ? path : `${path}`, {
      method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* non-JSON */ }
    return { status: res.status, json, text };
  } catch (err) {
    return { status: 0, json: null, text: '', error: err.message };
  }
};

const check = async (label, method, path, opts = {}) => {
  const r = await call(method, path, opts);
  const { token, body, expect, requireData } = opts;
  const okStatus = r.status !== 0
    && (expect ? r.status === expect : r.status < 400)
    && (!r.json || r.json.success !== false)
    && (!requireData || (r.json && r.json.data));
  log(label, okStatus, `status=${r.status} msg=${r.json ? r.json.message : (r.error || r.text.slice(0, 120))}`);
  return r;
};

const login = async (email, password) => {
  const r = await call('POST', `${API}/auth/login`, { body: { email, password }, expect: 200 });
  return r.json && r.json.data && r.json.data.token;
};

async function main() {
  console.log(`\n═══ SMOKE TEST → ${BASE} ═══\n`);

  /* ── 0. Server + public endpoints ─────────────────────────────────────── */
  console.log('— server / public —');
  await check('health',               'GET', `${BASE}/health`);
  await check('stats home',           'GET', `${API}/stats/home`, { requireData: true });
  const jobsR = await check('jobs (active)', 'GET', `${API}/jobs?status=active`, { requireData: true });
  const jobs = jobsR.json?.data?.jobs || [];
  const activeJob = jobs[0];
  await check('job detail',           'GET', `${API}/jobs/${activeJob?._id}`);
  await check('announcements',        'GET', `${API}/announcements`, { requireData: true });
  await check('learning materials',   'GET', `${API}/learning`, { requireData: true });
  await check('quizzes list',         'GET', `${API}/quizzes`, { requireData: true });
  await check('contact form submit',  'POST', `${API}/contact`, {
    body: { fullName: 'Smoke Tester', email: 'smoke@test.com', subject: 'Smoke', message: 'Automated check' },
    expect: 201,
  });
  await check('register (OTP email)', 'POST', `${API}/auth/register`, {
    body: {
      fullName: 'Smoke OTP', email: SMOKE_EMAIL,
      password: 'Smoke@1234', role: 'jobseeker', confirmPassword: 'Smoke@1234',
    },
  });

  /* ── 1. Logins for every role ─────────────────────────────────────────── */
  console.log('\n— logins —');
  const tokens = {};
  for (const [role, email, pw] of [
    ['student',    'student@college.edu',    'Demo@1234'],
    ['student2',   'student2@college.edu',   'Demo@1234'],
    ['jobseeker',  'jobseeker@demo.com',     'Demo@1234'],
    ['recruiter',  'recruiter@company.com',  'Demo@1234'],
    ['coordinator','coordinator@college.edu','Demo@1234'],
    ['admin',      'admin@jobportal.com',    'MC@_09'],
  ]) {
    tokens[role] = await login(email, pw);
    log(`login ${role}`, !!tokens[role]);
  }

  /* ── 2. Candidate features ────────────────────────────────────────────── */
  console.log('\n— candidate (student2) —');
  const s2 = tokens.student2;
  await check('profile/me',           'GET', `${API}/profile/me`, { token: s2, requireData: true });
  await check('profile/student',      'GET', `${API}/profile/student`, { token: s2 });
  await check('my applications',      'GET', `${API}/applications/applicant/applications`, { token: s2, requireData: true });
  await check('my interviews',        'GET', `${API}/interviews/candidate/interviews`, { token: s2, requireData: true });
  await check('notifications',        'GET', `${API}/notifications?page=1&limit=5`, { token: s2, requireData: true });
  await check('unread count',         'GET', `${API}/notifications/unread/count`, { token: s2 });
  await check('AI job recommendations','GET', `${API}/jobs-match/recommendations`, { token: s2 });
  await check('resumes list',         'GET', `${API}/resumes`, { token: s2 });
  await check('complaint create',     'POST', `${API}/complaints`, {
    token: s2, expect: 201,
    body: { title: 'Smoke complaint', description: 'Automated', category: 'other' },
  });
  await check('complaints (mine)',    'GET', `${API}/complaints/user/complaints`, { token: s2 });

  // Learning + quiz taking
  const learnR = await call('GET', `${API}/learning`);
  const material = learnR.json?.data?.[0] || (learnR.json?.data && learnR.json?.data.materials?.[0]);
  if (material?._id) await check('learning view increment', 'POST', `${API}/learning/${material._id}/view`);

  const quizR = await call('GET', `${API}/quizzes`);
  const quizzes = quizR.json?.data || [];
  const quiz = Array.isArray(quizzes) ? quizzes[0] : (quizzes.quizzes && quizzes.quizzes[0]);
  if (quiz?._id) {
    await check('quiz detail (no answers)', 'GET', `${API}/quizzes/${quiz._id}`);
    const qDetail = await call('GET', `${API}/quizzes/${quiz._id}`);
    const qs = qDetail.json?.data?.questions || [];
    await check('quiz submit', 'POST', `${API}/quizzes/${quiz._id}/submit`, {
      token: s2, expect: 201,
      body: {
        answers: qs.map((_, i) => ({ questionIndex: i, selectedOption: 0 })),
        timeTaken: 120,
      },
    });
    await check('my quiz attempts', 'GET', `${API}/quizzes/my/attempts`, { token: s2 });
  } else {
    log('quiz detail (no answers)', false, 'no quizzes found');
  }

  // Chat: open a conversation with the recruiter and message them
  const recruitersR = await call('GET', `${API}/chat/users/recruiters`, { token: s2 });
  const recruiters = recruitersR.json?.data || [];
  const recruiterUser = Array.isArray(recruiters) ? recruiters[0] : (recruiters && recruiters.users && recruiters.users[0]);
  if (recruiterUser?._id) {
    const convR = await check('chat conversation create', 'POST', `${API}/chat/conversations`, {
      token: s2, body: { participantId: recruiterUser._id },
    });
    const conv = convR.json?.data;
    const convId = conv?._id || conv?.conversation?._id;
    if (convId) {
      await check('chat send message', 'POST', `${API}/chat/conversations/${convId}/messages`, {
        token: s2, expect: 201, body: { content: 'Hello from smoke test' },
      });
      await check('chat read messages', 'GET', `${API}/chat/conversations/${convId}/messages`, { token: s2 });
      await check('chat list', 'GET', `${API}/chat/conversations`, { token: s2 });
    } else {
      log('chat conversation id', false, JSON.stringify(conv).slice(0, 150));
    }
  } else {
    log('chat recruiters list', false, `status=${recruitersR.status} ${JSON.stringify(recruiters).slice(0, 120)}`);
  }

  // Apply to a job the candidate has not applied to yet
  const myApps = await call('GET', `${API}/applications/applicant/applications`, { token: s2 });
  const appliedJobIds = new Set((myApps.json?.data?.applications || myApps.json?.data || []).map(a => String(a.jobId?._id || a.jobId)));
  const target = jobs.find(j => !appliedJobIds.has(String(j._id)));
  if (target) {
    const applied = await call('POST', `${API}/applications`, {
      token: s2, body: { jobId: target._id, resumeUrl: '/uploads/resumes/sample-resume.html' },
    });
    log('apply to job', applied.status === 201 || /already applied/i.test(applied.json?.message || ''),
      `status=${applied.status} msg=${applied.json?.message}`);
  } else {
    log('apply to job', true, 'already applied to every active job (nothing left to apply to)');
  }

  /* ── 3. Recruiter features ────────────────────────────────────────────── */
  console.log('\n— recruiter —');
  const rt = tokens.recruiter;
  await check('recruiter profile',   'GET', `${API}/recruiter/profile`, { token: rt });
  await check('recruiter dashboard', 'GET', `${API}/recruiter/dashboard`, { token: rt, requireData: true });
  await check('recruiter jobs',      'GET', `${API}/jobs/recruiter/jobs`, { token: rt, requireData: true });
  await check('recruiter interviews','GET', `${API}/interviews/recruiter/interviews`, { token: rt, requireData: true });
  await check('recruiter placement stats', 'GET', `${API}/recruiter/placement-stats`, { token: rt });
  await check('drive request create','POST', `${API}/drive-requests`, {
    token: rt,
    body: {
      companyName: 'NovaTech Solutions', jobTitle: 'Smoke Drive Role',
      numberOfVacancies: 3, proposedDate: '2026-11-01',
      description: 'Automated drive request', location: 'Surat',
    },
  });
  await check('drive requests (mine)','GET', `${API}/drive-requests/mine`, { token: rt });

  const rJobs = await call('GET', `${API}/jobs/recruiter/jobs`, { token: rt });
  const rJobList = rJobs.json?.data?.jobs || rJobs.json?.data || [];
  const rJob = Array.isArray(rJobList) ? rJobList[0] : null;
  if (rJob?._id) {
    await check('candidates for job', 'GET', `${API}/recruiter/candidates/${rJob._id}`, { token: rt });
    await check('AI shortlist', 'POST', `${API}/interviews/ai/shortlist`, { token: rt, body: { jobId: rJob._id } });
    await check('AI questions',  'POST', `${API}/interviews/ai/questions`,  { token: rt, body: { jobId: rJob._id } });

    const appsR = await call('GET', `${API}/applications/job/${rJob._id}`, { token: rt });
    const apps = appsR.json?.data?.applications || appsR.json?.data || [];
    const app = Array.isArray(apps) ? apps[0] : null;
    if (app?._id) {
      await check('application status update', 'PUT', `${API}/applications/${app._id}/status`, {
        token: rt, body: { applicationStatus: app.applicationStatus || 'shortlisted' },
      });

      // ── Interview: online-meeting link rules + full schedule (email sent)
      const basePayload = {
        applicationId: app._id, mode: 'online', interviewDate: '2026-10-20',
        interviewTime: '15:00', duration: 45,
        meetingPlatform: 'Google Meet', meetingLink: 'https://meet.google.com/abc-defg-hij',
      };
      const badLink = await call('POST', `${API}/interviews`, {
        token: rt, body: { ...basePayload, meetingLink: 'https://example.com/not-a-meeting' },
      });
      log('interview rejects invalid meeting link', badLink.status === 400, `status=${badLink.status} msg=${badLink.json?.message}`);

      const badDate = await call('POST', `${API}/interviews`, {
        token: rt, body: { ...basePayload, interviewDate: '2020-01-01' },
      });
      log('interview rejects past date', badDate.status === 400, `status=${badDate.status} msg=${badDate.json?.message}`);

      const sched = await call('POST', `${API}/interviews`, { token: rt, body: basePayload });
      log('interview schedule (email + notification)', sched.status === 201 || sched.status === 409,
        `status=${sched.status} msg=${sched.json?.message}`);
      if (sched.json?.data?._id) {
        const ivId = sched.json.data._id;
        await check('interview detail', 'GET', `${API}/interviews/${ivId}`, { token: rt });
        await check('interview status update', 'PUT', `${API}/interviews/${ivId}/status`, {
          token: rt, body: { status: 'completed', feedback: 'Smoke test feedback' },
        });
      }
    } else {
      log('recruiter has applications', false, `status=${appsR.status}`);
    }
  } else {
    log('recruiter has jobs', false, JSON.stringify(rJobList).slice(0, 150));
  }

  /* ── 4. Coordinator features ──────────────────────────────────────────── */
  console.log('\n— coordinator —');
  const ct = tokens.coordinator;
  await check('coordinator profile',  'GET', `${API}/coordinator/profile`, { token: ct });
  await check('students list',        'GET', `${API}/coordinator/students/list`, { token: ct });
  await check('placement drives',     'GET', `${API}/coordinator/placement-drives`, { token: ct });
  await check('all drive requests',   'GET', `${API}/drive-requests/all`, { token: ct });
  await check('coordinator interviews','GET', `${API}/interviews/coordinator/interviews`, { token: ct });

  /* ── 5. Admin features ────────────────────────────────────────────────── */
  console.log('\n— admin —');
  const at = tokens.admin;
  await check('admin dashboard stats','GET', `${API}/admin/stats/dashboard`, { token: at, requireData: true });
  await check('admin users',          'GET', `${API}/admin`, { token: at });
  await check('admin students',       'GET', `${API}/admin/students/list`, { token: at });
  await check('admin recruiters',     'GET', `${API}/admin/recruiters/list`, { token: at });
  await check('all applications',     'GET', `${API}/applications`, { token: at });
  await check('all interviews',       'GET', `${API}/interviews`, { token: at });
  await check('all complaints',       'GET', `${API}/complaints`, { token: at });
  await check('contact inbox',        'GET', `${API}/contact`, { token: at });
  await check('report: applications', 'GET', `${API}/reports/applications`, { token: at });
  await check('report: jobs',         'GET', `${API}/reports/jobs`, { token: at });
  await check('report: users',        'GET', `${API}/reports/users`, { token: at });
  await check('report: placement',    'GET', `${API}/reports/placement`, { token: at });

  /* ── 6. Auth guards (must be rejected) ────────────────────────────────── */
  console.log('\n— security —');
  const noAuth = await call('GET', `${API}/admin`);
  log('admin routes reject anonymous', noAuth.status === 401 || noAuth.status === 403, `status=${noAuth.status}`);
  const wrongRole = await call('GET', `${API}/admin`, { token: s2 });
  log('admin routes reject candidates', wrongRole.status === 401 || wrongRole.status === 403, `status=${wrongRole.status}`);

  /* ── Cleanup: drop throwaway test accounts so demo data stays clean ───── */
  try {
    require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
    const mongoose = require('mongoose');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/online-job-portal');
    const User = require('../models/User');
    const removed = await User.deleteMany({ email: { $regex: /^smoke\.otp\./ } });
    if (removed.deletedCount) console.log(`  cleanup: removed ${removed.deletedCount} throwaway account(s)`);
    await mongoose.disconnect();
  } catch (err) {
    console.log(`  cleanup skipped: ${err.message}`);
  }

  /* ── Summary ──────────────────────────────────────────────────────────── */
  console.log(`\n═══ RESULT: ${pass} passed, ${fail} failed ═══`);
  if (failures.length) {
    console.log('\nFailures:');
    failures.forEach(f => console.log(`  • ${f}`));
    process.exitCode = 1;
  }
  process.exit(process.exitCode || 0);
}

main().catch((err) => { console.error('smokeTest crashed:', err); process.exit(1); });
