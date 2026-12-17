const mongoose = require('mongoose');

const Interview          = require('../models/Interview');
const Application        = require('../models/Application');
const Job                = require('../models/Job');
const User               = require('../models/User');
const StudentProfile     = require('../models/StudentProfile');
const CoordinatorProfile = require('../models/CoordinatorProfile');

const {
  fmtDate,
  fmtTime,
  interviewInvitationEmail,
  interviewRescheduleEmail,
  interviewCancellationEmail,
} = require('../utils/interviewEmails');
const { combineDateTime } = require('../utils/dateTime');
const {
  sendInterviewEmail,
  notifyCandidate,
  interviewSummary,
} = require('../services/interviewMailer');
const {
  loadCandidateData,
  scoreCandidateForJob,
  generateInterviewQuestions,
} = require('../services/aiInterviewService');
const { generateInterviewQaItems, sanitizeQaItems } = require('../services/aiInterviewService');
const sendResponse = require('../utils/responseHandler');

const MEET_URL_RE  = /^https:\/\/meet\.google\.com\/[a-z0-9]{3}-?[a-z0-9]{4}-?[a-z0-9]{3}(\/|\?.*)?$/i;
const HTTPS_URL_RE = /^https:\/\/[^\s/$.?#].[^\s]*$/i;
const TIME_RE      = /^([01]\d|2[0-3]):[0-5]\d$/;

const ACTIVE_STATUSES = ['scheduled', 'rescheduled'];

/* ── Helpers ────────────────────────────────────────────────────────────────── */

const isValidMeetLink = (link, platform) => {
  if (!link) return false;
  if (!platform || /google\s*meet/i.test(platform)) return MEET_URL_RE.test(link.trim());
  return HTTPS_URL_RE.test(link.trim());
};

const POPULATE = [
  { path: 'candidateId', select: 'fullName email role' },
  { path: 'recruiterId', select: 'fullName email' },
  { path: 'jobId', select: 'title companyName recruiterId' },
  { path: 'applicationId', select: 'resumeUrl applicationStatus appliedDate' },
];

const loadForViewer = (query) => query.populate(POPULATE).sort({ interviewDate: -1, interviewTime: -1 });

// SECURITY: interview answers (qaItems[].answer) are RECRUITER-ONLY. When the
// viewer is the candidate, strip every answer while keeping the questions (the
// candidate may prepare from them). Works on lean objects and documents.
const stripAnswersForCandidate = (interviews) =>
  (Array.isArray(interviews) ? interviews : [interviews]).map((doc) => {
    const obj = doc && typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
    if (Array.isArray(obj.qaItems)) {
      obj.qaItems = obj.qaItems.map((item) => ({ question: item.question }));
    }
    return obj;
  });

/** Recruiters may only touch interviews for their own jobs. */
const loadOwnedInterview = async (interviewId, user) => {
  if (!mongoose.Types.ObjectId.isValid(interviewId)) {
    return { error: { status: 400, message: 'Invalid interview id' } };
  }
  const interview = await Interview.findById(interviewId).populate(POPULATE);
  if (!interview) return { error: { status: 404, message: 'Interview not found' } };

  const isOwner = String(interview.recruiterId?._id || interview.recruiterId) === String(user.userId);
  if (!isOwner && user.role !== 'admin') {
    return { error: { status: 403, message: 'You can only manage interviews you scheduled' } };
  }
  return { interview };
};

/* ── AI shortlisting ────────────────────────────────────────────────────────── */

// POST /api/interviews/ai/shortlist  { jobId }
const aiShortlistCandidates = async (req, res) => {
  try {
    const { jobId } = req.body;
    if (!jobId) return sendResponse(res, 400, false, 'jobId is required');

    const job = await Job.findById(jobId);
    if (!job) return sendResponse(res, 404, false, 'Job not found');
    if (String(job.recruiterId) !== String(req.user.userId) && req.user.role !== 'admin') {
      return sendResponse(res, 403, false, 'You can only shortlist applicants for your own jobs');
    }

    const applications = await Application.find({ jobId })
      .populate('applicantId', 'fullName email role')
      .sort({ appliedDate: -1 });

    const candidates = [];
    for (const app of applications) {
      const applicant = app.applicantId;
      if (!applicant) continue;

      const { profile, resume } = await loadCandidateData(applicant._id, applicant.role);
      const ai = scoreCandidateForJob(job, profile, resume);

      candidates.push({
        applicationId:    app._id,
        applicationStatus: app.applicationStatus,
        appliedDate:      app.appliedDate,
        resumeUrl:        app.resumeUrl || profile?.resumeUrl || '',
        candidate: {
          _id:       applicant._id,
          fullName:  applicant.fullName,
          email:     applicant.email,
          role:      applicant.role,
          candidateType: applicant.role === 'student' ? 'Student' : 'Job Seeker',
        },
        ai,
      });
    }

    candidates.sort((a, b) => b.ai.matchScore - a.ai.matchScore);

    sendResponse(res, 200, true, 'AI analysis completed', {
      job: {
        _id: job._id, title: job.title, companyName: job.companyName,
        requiredSkills: job.requiredSkills, qualificationRequired: job.qualificationRequired,
        experienceRequired: job.experienceRequired, location: job.location,
      },
      candidates,
      total: candidates.length,
      suggested: candidates.filter((c) => c.ai.matchScore >= 55).map((c) => c.applicationId),
      disclaimer: 'AI scores are recommendations only. The recruiter makes the final shortlisting decision.',
    });
  } catch (err) {
    console.error('aiShortlistCandidates:', err);
    sendResponse(res, 500, false, err.message);
  }
};

// POST /api/interviews/ai/questions  { jobId }
const generateAiQuestions = async (req, res) => {
  try {
    const { jobId } = req.body;
    if (!jobId) return sendResponse(res, 400, false, 'jobId is required');

    const job = await Job.findById(jobId);
    if (!job) return sendResponse(res, 404, false, 'Job not found');
    if (String(job.recruiterId) !== String(req.user.userId) && req.user.role !== 'admin') {
      return sendResponse(res, 403, false, 'You can only generate questions for your own jobs');
    }

    // Classic question groups (back-compat) + AI-generated Q&A pairs whose
    // answers remain recruiter-only once attached to an interview.
    const qaItems = await generateInterviewQaItems(job, req.body.count);
    sendResponse(res, 200, true, 'Interview questions generated', {
      ...generateInterviewQuestions(job),
      qaItems,
    });
  } catch (err) {
    console.error('generateAiQuestions:', err);
    sendResponse(res, 500, false, err.message);
  }
};

/* ── Scheduling ─────────────────────────────────────────────────────────────── */

const validateSchedulePayload = (body) => {
  const errors = [];
  const {
    applicationId, mode, interviewDate, interviewTime, duration,
    meetingLink, meetingPlatform, companyName, location,
  } = body;

  if (!applicationId) errors.push('Candidate application is required');
  if (!['online', 'offline'].includes(mode)) errors.push('Interview type must be online or offline');
  if (!interviewDate) errors.push('Interview date is required');
  if (!interviewTime || !TIME_RE.test(String(interviewTime))) errors.push('Interview time is required (HH:MM)');

  if (duration !== undefined && duration !== '' && duration !== null) {
    const d = Number(duration);
    if (Number.isNaN(d) || d < 5 || d > 480) errors.push('Duration must be between 5 and 480 minutes');
  }

  if (interviewDate && interviewTime && TIME_RE.test(String(interviewTime))) {
    const when = combineDateTime(interviewDate, interviewTime);
    if (!when) errors.push('Interview date is invalid');
    else if (when.getTime() < Date.now()) errors.push('Interview cannot be scheduled in the past');
  }

  if (mode === 'online') {
    if (!meetingLink) errors.push('Google Meet link is required for an online interview');
    else if (!isValidMeetLink(meetingLink, meetingPlatform)) {
      errors.push('Enter a valid meeting link (for example https://meet.google.com/abc-defg-hij)');
    }
  }

  if (mode === 'offline') {
    if (!companyName || !String(companyName).trim()) errors.push('Company name is required for an offline interview');
    if (!location || !String(location).trim()) errors.push('Interview location is required for an offline interview');
  }

  return errors;
};

// POST /api/interviews
const scheduleInterview = async (req, res) => {
  try {
    const recruiterId = req.user.userId;
    const errors = validateSchedulePayload(req.body);
    if (errors.length) return sendResponse(res, 400, false, errors.join('. '));

    const {
      applicationId, mode, interviewDate, interviewTime, duration = 30,
      meetingPlatform = 'Google Meet', meetingLink, location,
      companyName, contactPerson, contactNumber, room, instructions,
      aiMatchScore, questions, qaItems,
    } = req.body;

    // Q&A pairs (question + suggested answer) — answers stay recruiter-only;
    // candidate-facing APIs strip them before responding.
    const cleanQaItems = sanitizeQaItems(qaItems, 15);

    const application = await Application.findById(applicationId).populate('jobId');
    if (!application) return sendResponse(res, 404, false, 'Application not found');

    const job = application.jobId;
    if (!job) return sendResponse(res, 404, false, 'Job linked to this application no longer exists');
    if (String(job.recruiterId) !== String(recruiterId) && req.user.role !== 'admin') {
      return sendResponse(res, 403, false, 'You can only schedule interviews for your own jobs');
    }

    const candidateId = application.applicantId;
    const candidate = await User.findById(candidateId).select('fullName email role');
    if (!candidate) return sendResponse(res, 404, false, 'Candidate not found');

    const when = combineDateTime(interviewDate, interviewTime);

    const duplicate = await Interview.findOne({
      candidateId,
      jobId: job._id,
      interviewDate: { $gte: new Date(when.getFullYear(), when.getMonth(), when.getDate()) },
      interviewTime,
      status: { $in: ACTIVE_STATUSES },
    });
    if (duplicate) {
      return sendResponse(res, 409, false, 'An interview is already scheduled for this candidate at the same date and time');
    }

    const recruiter = await User.findById(recruiterId).select('fullName');

    let interview = new Interview({
      applicationId,
      recruiterId,
      candidateId,
      candidateType: candidate.role === 'student' ? 'student' : 'jobseeker',
      jobId: job._id,
      jobTitle: job.title,
      companyName: companyName || job.companyName,
      interviewDate,
      interviewTime,
      duration: Number(duration),
      mode,
      meetingPlatform: mode === 'online' ? (meetingPlatform || 'Google Meet') : '',
      meetingLink: mode === 'online' ? meetingLink.trim() : '',
      location: mode === 'offline' ? location.trim() : '',
      contactPerson: contactPerson || '',
      contactNumber: contactNumber || '',
      room: room || '',
      instructions: instructions || '',
      aiMatchScore: aiMatchScore !== undefined && aiMatchScore !== '' ? Number(aiMatchScore) : undefined,
      questions: cleanQaItems.length
        ? cleanQaItems.map((item) => item.question)
        : (Array.isArray(questions) ? questions.filter(Boolean).slice(0, 50) : []),
      qaItems: cleanQaItems,
      status: 'scheduled',
    });

    await interview.save();
    interview = await interview.populate(POPULATE);

    const emailSent = await sendInterviewEmail(interview, interviewInvitationEmail);

    await notifyCandidate({
      interview,
      title: 'Interview Scheduled',
      message: `Congratulations ${candidate.fullName}! You have been shortlisted for ${interviewSummary(interview)}.`,
      recruiterName: recruiter?.fullName || '',
    });

    sendResponse(res, 201, true,
      emailSent
        ? 'Interview scheduled. Invitation email sent to the candidate.'
        : 'Interview scheduled. Candidate notified in-app (email could not be delivered).',
      interview);
  } catch (err) {
    console.error('scheduleInterview:', err);
    const message = err.name === 'ValidationError'
      ? Object.values(err.errors).map((e) => e.message).join('. ')
      : err.message;
    sendResponse(res, 500, false, message);
  }
};

// PUT /api/interviews/:interviewId/reschedule
const rescheduleInterview = async (req, res) => {
  try {
    const { interviewDate, interviewTime, reason } = req.body;
    if (!interviewDate || !interviewTime) {
      return sendResponse(res, 400, false, 'New interview date and time are required');
    }
    if (!TIME_RE.test(String(interviewTime))) {
      return sendResponse(res, 400, false, 'Interview time must be in HH:MM format');
    }

    const { interview, error } = await loadOwnedInterview(req.params.interviewId, req.user);
    if (error) return sendResponse(res, error.status, false, error.message);

    if (!ACTIVE_STATUSES.includes(interview.status)) {
      return sendResponse(res, 400, false, `A ${interview.status} interview cannot be rescheduled`);
    }

    const when = combineDateTime(interviewDate, interviewTime);
    if (!when) return sendResponse(res, 400, false, 'Interview date is invalid');
    if (when.getTime() < Date.now()) return sendResponse(res, 400, false, 'Interview cannot be rescheduled to a past date and time');

    const previous = { interviewDate: interview.interviewDate, interviewTime: interview.interviewTime };

    interview.previousSchedule.push({
      interviewDate: previous.interviewDate,
      interviewTime: previous.interviewTime,
      reason: reason || '',
      changedAt: new Date(),
    });
    interview.interviewDate = interviewDate;
    interview.interviewTime = interviewTime;
    interview.status = 'rescheduled';
    interview.rescheduleReason = reason || '';
    interview.reminderSent = false;
    await interview.save();

    const emailSent = await sendInterviewEmail(interview, interviewRescheduleEmail, {
      previous,
      rescheduleReason: reason || '',
    });

    await notifyCandidate({
      interview,
      title: 'Interview Rescheduled',
      message: `Your interview for ${interviewSummary(interview)} has been rescheduled from ${fmtDate(previous.interviewDate)} ${fmtTime(previous.interviewTime)}.${reason ? ` Reason: ${reason}` : ''}`,
    });

    sendResponse(res, 200, true,
      emailSent ? 'Interview rescheduled. Updated email sent to the candidate.' : 'Interview rescheduled. Candidate notified in-app.',
      interview);
  } catch (err) {
    console.error('rescheduleInterview:', err);
    sendResponse(res, 500, false, err.message);
  }
};

// PUT /api/interviews/:interviewId/cancel  (DELETE keeps working for older clients)
const cancelInterview = async (req, res) => {
  try {
    const { interview, error } = await loadOwnedInterview(req.params.interviewId, req.user);
    if (error) return sendResponse(res, error.status, false, error.message);

    if (interview.status === 'cancelled') {
      return sendResponse(res, 400, false, 'This interview is already cancelled');
    }

    const reason = req.body?.reason || '';
    interview.status = 'cancelled';
    interview.cancellationReason = reason;
    interview.reminderSent = true; // stop reminders for a cancelled interview
    await interview.save();

    const emailSent = await sendInterviewEmail(interview, interviewCancellationEmail, { cancellationReason: reason });

    await notifyCandidate({
      interview,
      title: 'Interview Cancelled',
      message: `Your interview for ${interviewSummary(interview)} has been cancelled.${reason ? ` Reason: ${reason}` : ''}`,
    });

    sendResponse(res, 200, true,
      emailSent ? 'Interview cancelled. Candidate notified by email.' : 'Interview cancelled. Candidate notified in-app.',
      interview);
  } catch (err) {
    console.error('cancelInterview:', err);
    sendResponse(res, 500, false, err.message);
  }
};

// PUT /api/interviews/:interviewId/status  { status, feedback }
const updateInterviewStatus = async (req, res) => {
  try {
    const { status, feedback } = req.body;
    if (!Interview.INTERVIEW_STATUSES.includes(status)) {
      return sendResponse(res, 400, false, `Status must be one of: ${Interview.INTERVIEW_STATUSES.join(', ')}`);
    }

    const { interview, error } = await loadOwnedInterview(req.params.interviewId, req.user);
    if (error) return sendResponse(res, error.status, false, error.message);

    if (status === 'cancelled') {
      return sendResponse(res, 400, false, 'Use the cancel interview action so the candidate is notified');
    }

    interview.status = status;
    if (feedback !== undefined) interview.feedback = feedback;
    await interview.save();

    if (status === 'completed' || status === 'no-show') {
      await notifyCandidate({
        interview,
        title: status === 'completed' ? 'Interview Completed' : 'Interview Marked as No Show',
        message: `Your interview for ${interviewSummary(interview)} was marked as ${status === 'completed' ? 'completed' : 'no show'} by the recruiter.`,
      });
    }

    sendResponse(res, 200, true, 'Interview status updated', interview);
  } catch (err) {
    console.error('updateInterviewStatus:', err);
    sendResponse(res, 500, false, err.message);
  }
};

/* ── Reads ──────────────────────────────────────────────────────────────────── */

const applyListFilters = (filter, now = new Date()) => {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  switch (filter) {
    case 'upcoming':   return { status: { $in: ACTIVE_STATUSES }, interviewDate: { $gte: startOfToday } };
    case 'past':       return { interviewDate: { $lt: startOfToday } };
    case 'completed':  return { status: 'completed' };
    case 'cancelled':  return { status: 'cancelled' };
    case 'online':     return { mode: 'online' };
    case 'offline':    return { mode: 'offline' };
    default:           return {};
  }
};

const withStats = async (match) => {
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const [total, upcoming, completed, cancelled, online, offline, noShow] = await Promise.all([
    Interview.countDocuments(match),
    Interview.countDocuments({ ...match, status: { $in: ACTIVE_STATUSES }, interviewDate: { $gte: startOfToday } }),
    Interview.countDocuments({ ...match, status: 'completed' }),
    Interview.countDocuments({ ...match, status: 'cancelled' }),
    Interview.countDocuments({ ...match, mode: 'online' }),
    Interview.countDocuments({ ...match, mode: 'offline' }),
    Interview.countDocuments({ ...match, status: 'no-show' }),
  ]);
  return { total, upcoming, completed, cancelled, online, offline, noShow };
};

// GET /api/interviews/candidate/interviews
const getCandidateInterviews = async (req, res) => {
  try {
    const candidateId = req.user.userId;
    const filter = req.query.filter || 'all';

    const interviews = await loadForViewer(
      Interview.find({ candidateId, ...applyListFilters(filter) })
    );

    // Answers attached to interviews are recruiter-only — candidates see the
    // questions but never the model answers.
    sendResponse(res, 200, true, 'Interviews retrieved successfully', stripAnswersForCandidate(interviews));
  } catch (err) {
    console.error('getCandidateInterviews:', err);
    sendResponse(res, 500, false, err.message);
  }
};

// GET /api/interviews/recruiter/interviews
const getRecruiterInterviews = async (req, res) => {
  try {
    const recruiterId = req.user.userId;
    const filter = req.query.filter || 'all';
    const { jobId } = req.query;

    const match = { recruiterId, ...applyListFilters(filter) };
    if (jobId) match.jobId = jobId;

    const [interviews, stats] = await Promise.all([
      loadForViewer(Interview.find(match)),
      withStats({ recruiterId }),
    ]);

    sendResponse(res, 200, true, 'Interviews retrieved successfully', { interviews, stats });
  } catch (err) {
    console.error('getRecruiterInterviews:', err);
    sendResponse(res, 500, false, err.message);
  }
};

// GET /api/interviews/coordinator/interviews — read-only view of college students
const getCoordinatorInterviews = async (req, res) => {
  try {
    const profile = await CoordinatorProfile.findOne({ userId: req.user.userId }).lean();
    const collegeName = (profile?.collegeName || '').trim().toLowerCase();

    let candidateIds = null;
    if (collegeName) {
      const students = await StudentProfile.find({
        collegeName: { $regex: `^${collegeName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
      }).select('userId').lean();
      candidateIds = students.map((s) => s.userId);
    }

    const match = candidateIds
      ? { candidateId: { $in: candidateIds }, candidateType: 'student' }
      : { candidateType: 'student' };

    const filter = req.query.filter || 'all';
    const interviews = await loadForViewer(Interview.find({ ...match, ...applyListFilters(filter) }));
    const stats = await withStats(match);

    sendResponse(res, 200, true, 'Student interviews retrieved', { interviews, stats, scopedToCollege: !!collegeName });
  } catch (err) {
    console.error('getCoordinatorInterviews:', err);
    sendResponse(res, 500, false, err.message);
  }
};

// GET /api/interviews — admin monitor
const getAllInterviews = async (req, res) => {
  try {
    const filter = req.query.filter || 'all';
    const interviews = await loadForViewer(Interview.find(applyListFilters(filter)));
    const stats = await withStats({});

    sendResponse(res, 200, true, 'Interviews retrieved successfully', { interviews, stats });
  } catch (err) {
    console.error('getAllInterviews:', err);
    sendResponse(res, 500, false, err.message);
  }
};

// GET /api/interviews/:interviewId
const getInterviewById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.interviewId)) {
      return sendResponse(res, 400, false, 'Invalid interview id');
    }

    const interview = await Interview.findById(req.params.interviewId).populate(POPULATE);
    if (!interview) return sendResponse(res, 404, false, 'Interview not found');

    const uid = String(req.user.userId);
    const isCandidate = String(interview.candidateId?._id || interview.candidateId) === uid;
    const isRecruiter = String(interview.recruiterId?._id || interview.recruiterId) === uid;

    if (!isCandidate && !isRecruiter && !['admin', 'coordinator'].includes(req.user.role)) {
      return sendResponse(res, 403, false, 'You do not have access to this interview');
    }

    // Answers are recruiter-only — strip them when the viewer is the candidate.
    const payload = isCandidate && !isRecruiter && !['admin', 'coordinator'].includes(req.user.role)
      ? stripAnswersForCandidate([interview])[0]
      : interview;

    sendResponse(res, 200, true, 'Interview retrieved successfully', payload);
  } catch (err) {
    console.error('getInterviewById:', err);
    sendResponse(res, 500, false, err.message);
  }
};

module.exports = {
  aiShortlistCandidates,
  generateAiQuestions,
  scheduleInterview,
  rescheduleInterview,
  cancelInterview,
  updateInterviewStatus,
  getCandidateInterviews,
  getRecruiterInterviews,
  getCoordinatorInterviews,
  getAllInterviews,
  getInterviewById,
};
