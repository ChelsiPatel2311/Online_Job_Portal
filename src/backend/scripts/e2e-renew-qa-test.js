/**
 * Throwaway E2E verification for:
 *  1. Job expiry monitor → marks unfilled expired job + sends renewal email
 *  2. GET /jobs/recruiter/jobs → enriched counts + needsRenewal
 *  3. POST /api/jobs/:id/renew → new date, back to active, renewal logged
 *  4. POST /api/interviews/ai/questions → qaItems with answers
 *  5. Interview Q&A → answers visible to recruiter, STRIPPED for candidate
 * Deletes every test document it created.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const Job = require('../models/Job');
const User = require('../models/User');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const { checkExpiredJobs } = require('../services/jobExpiryService');

const BASE = 'http://localhost:5000/api';
const results = [];
const ok = (name, cond, extra = '') => {
  results.push({ name, pass: !!cond, extra });
  console.log(`${cond ? '✅' : '❌'} ${name}${extra ? ` — ${extra}` : ''}`);
};

const api = async (path, { method = 'GET', token, body } = {}) => {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try { json = await res.json(); } catch { /* non-JSON */ }
  return { status: res.status, json };
};

const main = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  // Remove leftovers from any previous crashed run
  const staleJobs = await Job.find({ title: 'E2E Test Role — Renewal Cycle' }).select('_id');
  const staleIds = staleJobs.map((j) => j._id);
  if (staleIds.length) {
    await Interview.deleteMany({ jobId: { $in: staleIds } });
    await Application.deleteMany({ jobId: { $in: staleIds } });
    await Job.deleteMany({ _id: { $in: staleIds } });
    console.log(`🧹 Removed ${staleIds.length} leftover test job(s) from a previous run.`);
  }

  const recruiter = await User.findOne({ role: 'recruiter' });
  if (!recruiter) throw new Error('No recruiter user in DB — create one first');
  const candidate = await User.findOne({ role: { $in: ['student', 'jobseeker'] } });
  if (!candidate) throw new Error('No candidate user in DB — create one first');

  const rToken = jwt.sign({ userId: recruiter._id, role: recruiter.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const cToken = jwt.sign({ userId: candidate._id, role: candidate.role }, process.env.JWT_SECRET, { expiresIn: '1h' });

  // ── 1. Create an ACTIVE job whose deadline already passed (yesterday) ──────
  const job = await Job.create({
    recruiterId: recruiter._id,
    title: 'E2E Test Role — Renewal Cycle',
    description: 'Temporary job used to verify the expiry monitor and renewal flow.',
    requiredSkills: ['Testing'],
    experienceRequired: '0-1 years',
    qualificationRequired: 'Any',
    location: 'Remote',
    employmentType: 'full-time',
    numberOfVacancies: 2,
    applicationDeadline: new Date(Date.now() - 24 * 60 * 60 * 1000), // yesterday
    jobStatus: 'active',
    companyName: 'E2E Test Co',
  });

  const run = await checkExpiredJobs();
  const after = await Job.findById(job._id);
  ok('1a. monitor processed at least the test job', run.checked >= 1, `checked=${run.checked} notified=${run.notified}`);
  ok('1b. expired unfilled job marked jobStatus=expired', after.jobStatus === 'expired', after.jobStatus);
  ok('1c. expiryNotifiedAt recorded (one email per cycle)', !!after.expiryNotifiedAt);

  // ── 2. Recruiter jobs endpoint enriched ───────────────────────────────────
  const list = await api('/jobs/recruiter/jobs', { token: rToken });
  const listed = (list.json?.data || []).find((j) => j._id === String(job._id));
  ok('2a. GET /jobs/recruiter/jobs = 200', list.status === 200);
  ok('2b. job carries filledCount/applicationsCount', listed && listed.filledCount === 0 && listed.applicationsCount === 0,
    listed ? `filled=${listed.filledCount} apps=${listed.applicationsCount}` : 'not found');
  ok('2c. needsRenewal=true for expired unfilled job', listed?.needsRenewal === true);

  // ── 3. Renew with a new future date ───────────────────────────────────────
  const newDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const renew = await api(`/jobs/${job._id}/renew`, {
    method: 'POST', token: rToken, body: { applicationDeadline: newDate.toISOString() },
  });
  const renewed = await Job.findById(job._id);
  ok('3a. POST /jobs/:id/renew = 200', renew.status === 200, renew.json?.message);
  ok('3b. job active again with new deadline', renewed.jobStatus === 'active' && +renewed.applicationDeadline > Date.now());
  ok('3c. renewal recorded in history', renewed.renewals?.length === 1);
  ok('3d. expiryNotifiedAt cleared (fresh cycle)', !renewed.expiryNotifiedAt);

  // Renewal guard: past date rejected
  const badRenew = await api(`/jobs/${job._id}/renew`, {
    method: 'POST', token: rToken, body: { applicationDeadline: new Date(Date.now() - 1000).toISOString() },
  });
  ok('3e. past new-date rejected (400)', badRenew.status === 400);

  // Foreign recruiter cannot renew (candidate token is wrong role → 403 route)
  const foreign = await api(`/jobs/${job._id}/renew`, {
    method: 'POST', token: cToken, body: { applicationDeadline: new Date(newDate).toISOString() },
  });
  ok('3f. non-recruiter blocked by role middleware (403)', foreign.status === 403);

  // ── 4. AI question generation with answers ────────────────────────────────
  const qa = await api('/interviews/ai/questions', { method: 'POST', token: rToken, body: { jobId: String(job._id) } });
  const items = qa.json?.data?.qaItems || [];
  ok('4a. /interviews/ai/questions = 200', qa.status === 200);
  ok('4b. qaItems generated (>=3)', items.length >= 3, `count=${items.length} source=${items[0]?.source}`);
  ok('4c. every item has question AND non-empty answer',
    items.length > 0 && items.every((i) => i.question && i.answer),
    items[0] ? `sampleQ="${String(items[0].question).slice(0, 60)}"` : 'none');

  // ── 5. Interview stores Q&A; answers recruiter-only ───────────────────────
  const application = await Application.create({
    jobId: job._id,
    applicantId: candidate._id,
    resumeUrl: 'http://localhost:5000/uploads/e2e-resume.pdf',
    applicationStatus: 'shortlisted',
  });
  const sampleItems = items.slice(0, 3).map((i) => ({ question: i.question, answer: i.answer }));
  const interview = await Interview.create({
    applicationId: application._id,
    recruiterId: recruiter._id,
    candidateId: candidate._id,
    candidateType: candidate.role === 'student' ? 'student' : 'jobseeker',
    jobId: job._id,
    jobTitle: job.title,
    companyName: job.companyName,
    interviewDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    interviewTime: '10:00',
    mode: 'offline',
    location: 'HQ',
    qaItems: sampleItems,
  });

  const asRecruiter = await api(`/interviews/${interview._id}`, { token: rToken });
  const rItems = asRecruiter.json?.data?.qaItems || [];
  ok('5a. recruiter sees answers', rItems.length === 3 && rItems.every((i) => !!i.answer));

  const asCandidate = await api(`/interviews/${interview._id}`, { token: cToken });
  const cItems = asCandidate.json?.data?.qaItems;
  ok('5b. candidate gets questions WITHOUT answers',
    Array.isArray(cItems) && cItems.length === 3 && cItems.every((i) => i.answer === undefined),
    JSON.stringify(cItems?.[0] || null));

  const candList = await api('/interviews/candidate/interviews', { token: cToken });
  const listedItems = (candList.json?.data || [])
    .filter((iv) => String(iv._id) === String(interview._id))
    .flatMap((iv) => iv.qaItems || []);
  ok('5c. candidate LIST also strips answers',
    listedItems.length === 3 && listedItems.every((i) => i.answer === undefined));

  const recList = await api('/interviews/recruiter/interviews', { token: rToken });
  const recData = recList.json?.data;
  const recInts = Array.isArray(recData) ? recData : (recData?.interviews || []);
  const recListed = recInts
    .flatMap((iv) => (String(iv._id) === String(interview._id) ? iv.qaItems || [] : []));
  ok('5d. recruiter list keeps answers', recListed.length === 3 && recListed.every((i) => !!i.answer));

  // ── Cleanup ────────────────────────────────────────────────────────────────
  await Interview.deleteOne({ _id: interview._id });
  await Application.deleteOne({ _id: application._id });
  await Job.deleteOne({ _id: job._id });
  console.log('\n🧹 Test documents deleted.');

  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  await mongoose.disconnect();
  process.exit(failed.length ? 1 : 0);
};

main().catch((err) => { console.error('TEST CRASH:', err); process.exit(1); });
