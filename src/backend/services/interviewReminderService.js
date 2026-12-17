/**
 * Automatic interview reminders.
 *
 * Runs on an interval (no extra npm dependency) and reminds candidates whose
 * interview starts within the next 24 hours. `reminderSent` guarantees a
 * reminder is never delivered twice for the same schedule — rescheduling resets
 * it so the candidate is reminded about the new slot.
 */

const Interview    = require('../models/Interview');
const sendEmail    = require('../utils/sendEmail');
const { combineDateTime } = require('../utils/dateTime');
const { interviewReminderEmail, fmtDate, fmtTime } = require('../utils/interviewEmails');
const { buildEmailData, notifyCandidate } = require('./interviewMailer');

const REMINDER_WINDOW_MS = 24 * 60 * 60 * 1000;
const CHECK_INTERVAL_MS  = 15 * 60 * 1000;
const ACTIVE_STATUSES    = ['scheduled', 'rescheduled'];

const sendDueReminders = async () => {
  const now = Date.now();
  const windowEnd = now + REMINDER_WINDOW_MS;

  const pending = await Interview.find({
    status: { $in: ACTIVE_STATUSES },
    reminderSent: false,
  }).populate('candidateId', 'fullName email').populate('recruiterId', 'fullName email');

  let sent = 0;

  for (const interview of pending) {
    const when = combineDateTime(interview.interviewDate, interview.interviewTime);
    if (!when) continue;

    const startsAt = when.getTime();
    if (startsAt < now || startsAt > windowEnd) continue;

    // Claim the reminder before sending so a crash cannot duplicate it.
    interview.reminderSent = true;
    await interview.save();

    try {
      const data = await buildEmailData(interview);
      if (data.candidateEmail) {
        const { subject, html } = interviewReminderEmail(data);
        await sendEmail(data.candidateEmail, subject, html);
      }

      const detail = interview.mode === 'online'
        ? `${interview.meetingPlatform || 'Google Meet'} link: ${interview.meetingLink}`
        : `Location: ${interview.location}${interview.room ? `, ${interview.room}` : ''}${interview.contactPerson ? ` (contact ${interview.contactPerson}${interview.contactNumber ? `, ${interview.contactNumber}` : ''})` : ''}`;

      await notifyCandidate({
        interview,
        title: 'Interview Reminder',
        message: `Reminder: your interview for ${interview.jobTitle || 'the position'} at ${interview.companyName || 'the company'} is on ${fmtDate(interview.interviewDate)} at ${fmtTime(interview.interviewTime)}. ${detail}`,
      });

      sent += 1;
    } catch (err) {
      console.error(`Interview reminder failed for ${interview._id}:`, err.message);
      interview.reminderSent = false;
      await interview.save();
    }
  }

  if (sent) console.log(`⏰ Sent ${sent} interview reminder(s)`);
  return sent;
};

const startInterviewReminders = () => {
  const timer = setInterval(() => {
    sendDueReminders().catch((err) => console.error('Interview reminder run failed:', err.message));
  }, CHECK_INTERVAL_MS);
  timer.unref?.();

  sendDueReminders().catch((err) => console.error('Interview reminder run failed:', err.message));
  console.log('⏰ Interview reminders enabled (24h window, checked every 15 min)');
};

module.exports = { startInterviewReminders, sendDueReminders };
