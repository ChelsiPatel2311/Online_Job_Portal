/**
 * Shared interview communication helpers — used by the interview controller and
 * by the automatic reminder scheduler so emails and in-app notifications are
 * produced the same way everywhere.
 */

const User           = require('../models/User');
const Notification   = require('../models/Notification');
const RecruiterProfile = require('../models/RecruiterProfile');
const sendEmail      = require('../utils/sendEmail');
const { fmtDate, fmtTime } = require('../utils/interviewEmails');

const recruiterContact = async (recruiterId) => {
  const [user, profile] = await Promise.all([
    User.findById(recruiterId).select('fullName email'),
    RecruiterProfile.findOne({ userId: recruiterId }).lean(),
  ]);
  return {
    recruiterName:  profile?.fullName || user?.fullName || 'Recruitment Team',
    recruiterEmail: profile?.companyEmail || profile?.email || user?.email || '',
    contactNumber:  profile?.mobileNumber || '',
    companyName:    profile?.companyName || '',
  };
};

/** Shape consumed by every template in utils/interviewEmails.js. */
const buildEmailData = async (interview, extra = {}) => {
  const candidate = interview.candidateId?.fullName
    ? interview.candidateId
    : await User.findById(interview.candidateId).select('fullName email');

  const contact = await recruiterContact(interview.recruiterId?._id || interview.recruiterId);

  return {
    candidateName:   candidate?.fullName || 'Candidate',
    candidateEmail:  candidate?.email || '',
    jobTitle:        interview.jobTitle || interview.jobId?.title || 'Position',
    companyName:     interview.companyName || interview.jobId?.companyName || contact.companyName || 'Company',
    mode:            interview.mode,
    interviewDate:   interview.interviewDate,
    interviewTime:   interview.interviewTime,
    duration:        interview.duration,
    meetingPlatform: interview.meetingPlatform,
    meetingLink:     interview.meetingLink,
    location:        interview.location,
    room:            interview.room,
    contactPerson:   interview.contactPerson || contact.recruiterName,
    contactNumber:   interview.contactNumber || contact.contactNumber,
    instructions:    interview.instructions,
    recruiterName:   contact.recruiterName,
    recruiterEmail:  contact.recruiterEmail,
    ...extra,
  };
};

const sendInterviewEmail = async (interview, templateFn, extra = {}) => {
  const data = await buildEmailData(interview, extra);
  if (!data.candidateEmail) return false;

  const { subject, html } = templateFn(data, extra.previous || {});
  const sent = await sendEmail(data.candidateEmail, subject, html);

  if (sent) {
    interview.emailSent = true;
    interview.emailSentAt = new Date();
    await interview.save();
  }
  return sent;
};

const notifyCandidate = async ({ interview, title, message, recruiterName }) => {
  // Mirror the email outcome inside the in-app notification so the candidate can
  // see from the project itself that a mail copy went out too.
  const mailNote = interview.emailSent
    ? ' A copy of this has also been emailed to your registered email address.'
    : '';

  await Notification.create({
    userId:     interview.candidateId?._id || interview.candidateId,
    title,
    message: message + mailNote,
    type:       'interview',
    link:       'interviews',
    refId:      interview._id,
    sentBy:     interview.recruiterId?._id || interview.recruiterId,
    // Reschedule/cancel callers don't pass a name — fall back to the (populated)
    // recruiter so the UI can always show "From: <name>".
    sentByName: recruiterName || interview.recruiterId?.fullName || '',
  });
};

const interviewSummary = (interview) =>
  `${interview.jobTitle || interview.jobId?.title || 'the position'} at ` +
  `${interview.companyName || interview.jobId?.companyName || 'the company'} on ` +
  `${fmtDate(interview.interviewDate)} at ${fmtTime(interview.interviewTime)} (${interview.mode})`;

module.exports = {
  recruiterContact,
  buildEmailData,
  sendInterviewEmail,
  notifyCandidate,
  interviewSummary,
};
