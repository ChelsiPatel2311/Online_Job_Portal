/**
 * Interview email templates. All content is generated from real interview,
 * job, candidate and recruiter data — recruiters never type these emails.
 * Rendering reuses utils/sendEmail.js so SMTP configuration stays in one place.
 */

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

const fmtTime = (t) => {
  if (!t) return '';
  const [h, m] = String(t).split(':').map(Number);
  if (Number.isNaN(h)) return String(t);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m || 0).padStart(2, '0')} ${suffix}`;
};

const fmtDuration = (mins) => {
  if (!mins) return '';
  if (mins < 60) return `${mins} minutes`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} hr ${m} min` : `${h} hour${h > 1 ? 's' : ''}`;
};

const row = (label, value) =>
  value
    ? `<tr>
         <td style="padding:7px 0;color:#666;font-size:13px;width:170px;vertical-align:top">${esc(label)}</td>
         <td style="padding:7px 0;color:#1a1a2e;font-size:14px;font-weight:700;vertical-align:top;word-break:break-word">${value}</td>
       </tr>`
    : '';

const shell = ({ accent, title, body, footerNote }) => `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body{font-family:'Segoe UI',Arial,sans-serif;background:#f8f9ff;margin:0;padding:20px}
  .container{max-width:600px;margin:0 auto;background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.1);overflow:hidden}
  .header{background:linear-gradient(135deg,${accent} 0%,#764ba2 100%);padding:30px 28px;text-align:center}
  .header h1{color:#fff;margin:0;font-size:22px}
  .header p{color:rgba(255,255,255,.85);margin:6px 0 0;font-size:13px}
  .body{padding:28px}
  .details{width:100%;border-collapse:collapse;background:#f8f9ff;border-left:4px solid #667eea;border-radius:8px;margin:18px 0}
  .details td{padding:7px 14px}
  .cta{display:inline-block;background:linear-gradient(135deg,#1a73e8,#0b57d0);color:#fff;text-decoration:none;padding:13px 30px;border-radius:8px;font-weight:700;font-size:15px;margin:8px 0 4px}
  .note{background:#fff3e0;border-left:4px solid #ff8f00;border-radius:8px;padding:14px 18px;margin:16px 0;font-size:13.5px;color:#5d4037;line-height:1.6}
  .instructions{background:#f0f0ff;border-radius:8px;padding:14px 18px;margin:16px 0;font-size:13.5px;color:#444;line-height:1.7}
  .contact{border-top:1px solid #eee;margin-top:22px;padding-top:16px;font-size:13px;color:#666;line-height:1.7}
  .footer{background:#f8f9ff;padding:14px;text-align:center;color:#999;font-size:12px}
</style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${esc(title)}</h1>
    </div>
    <div class="body">
      ${body}
      ${footerNote ? `<div class="contact">${footerNote}</div>` : ''}
    </div>
    <div class="footer">&copy; ${new Date().getFullYear()} Smart Career Portal — SRIMCA, Uka Tarsadia University</div>
  </div>
</body>
</html>`;

const detailsTable = (rows) =>
  `<table class="details">${rows.filter(Boolean).join('')}</table>`;

const contactFooter = (d) => `
  <strong style="color:#1a1a2e">Contact</strong><br/>
  ${esc(d.recruiterName || 'Recruitment Team')}${d.companyName ? ` · ${esc(d.companyName)}` : ''}<br/>
  ${d.recruiterEmail ? `${esc(d.recruiterEmail)}<br/>` : ''}
  ${d.contactNumber ? `${esc(d.contactNumber)}<br/>` : ''}
  ${d.contactPerson ? `Contact person: ${esc(d.contactPerson)}` : ''}
`;

const instructionList = (d, defaults) => {
  const items = d.instructions ? String(d.instructions).split(/\n+/).filter(Boolean) : defaults;
  return `<div class="instructions"><strong style="color:#1a1a2e">Instructions</strong><ul style="margin:8px 0 0;padding-left:20px">${
    items.map((i) => `<li>${esc(i)}</li>`).join('')
  }</ul></div>`;
};

const ONLINE_DEFAULTS = [
  'Join the Google Meet link 5–10 minutes before the scheduled time.',
  'Check that your camera and microphone are working.',
  'Use a stable internet connection and a quiet background.',
  'Keep your resume and a notepad handy during the interview.',
];

const OFFLINE_DEFAULTS = [
  'Arrive 10–15 minutes before the scheduled time.',
  'Bring an updated printed resume and your original documents.',
  'Dress formally and carry a government-issued photo ID.',
  'Report to the contact person at the reception on arrival.',
];

/* ── Invitation ─────────────────────────────────────────────────────────────── */
const interviewInvitationEmail = (d) => {
  const isOnline = d.mode === 'online';
  const subject = `Interview Invitation – ${d.jobTitle || 'Position'} – ${d.companyName || 'Company'}`;

  const details = detailsTable([
    row('Candidate', esc(d.candidateName)),
    row('Job Position', esc(d.jobTitle)),
    row('Company', esc(d.companyName)),
    row('Interview Type', isOnline ? 'Online' : 'Offline'),
    row('Date', esc(fmtDate(d.interviewDate))),
    row('Time', esc(fmtTime(d.interviewTime))),
    row('Duration', esc(fmtDuration(d.duration))),
    isOnline
      ? row('Platform', esc(d.meetingPlatform || 'Google Meet'))
      : row('Company Location', esc(d.location)),
    !isOnline && d.room ? row('Room / Floor', esc(d.room)) : '',
    !isOnline && d.contactPerson ? row('Contact Person', esc(d.contactPerson)) : '',
    !isOnline && d.contactNumber ? row('Contact Number', esc(d.contactNumber)) : '',
  ]);

  const cta = isOnline && d.meetingLink
    ? `<div style="text-align:center;margin:20px 0">
         <a class="cta" href="${esc(d.meetingLink)}" target="_blank" rel="noopener">Join ${esc(d.meetingPlatform || 'Google Meet')}</a>
         <div style="font-size:12px;color:#999;margin-top:8px;word-break:break-all">${esc(d.meetingLink)}</div>
       </div>`
    : '';

  const body = `
    <p style="color:#333;font-size:15px">Dear <strong>${esc(d.candidateName)}</strong>,</p>
    <p style="color:#555;font-size:14px;line-height:1.7">
      Congratulations! After reviewing your application you have been <strong style="color:#e65100">shortlisted</strong>
      for the <strong>${esc(d.jobTitle)}</strong> position at <strong>${esc(d.companyName)}</strong>.
      Your ${isOnline ? 'online' : 'in-person'} interview has been scheduled — the details are below.
    </p>
    ${details}
    ${cta}
    ${instructionList(d, isOnline ? ONLINE_DEFAULTS : OFFLINE_DEFAULTS)}
    <p style="color:#555;font-size:14px;line-height:1.6">
      Please confirm your availability by logging in to your candidate dashboard.
      We look forward to speaking with you.
    </p>`;

  return { subject, html: shell({ accent: '#667eea', title: 'Interview Invitation', body, footerNote: contactFooter(d) }) };
};

/* ── Reschedule ─────────────────────────────────────────────────────────────── */
const interviewRescheduleEmail = (d, previous = {}) => {
  const isOnline = d.mode === 'online';
  const subject = `Interview Rescheduled – ${d.jobTitle || 'Position'} – ${d.companyName || 'Company'}`;

  const details = detailsTable([
    row('Candidate', esc(d.candidateName)),
    row('Job Position', esc(d.jobTitle)),
    row('Company', esc(d.companyName)),
    row('Interview Type', isOnline ? 'Online' : 'Offline'),
    row('Previous Date & Time', `${esc(fmtDate(previous.interviewDate || d.interviewDate))} · ${esc(fmtTime(previous.interviewTime || d.interviewTime))}`),
    row('New Date', esc(fmtDate(d.interviewDate))),
    row('New Time', esc(fmtTime(d.interviewTime))),
    row('Duration', esc(fmtDuration(d.duration))),
    isOnline ? row('Meeting Link', `<a href="${esc(d.meetingLink)}" style="color:#667eea">${esc(d.meetingLink)}</a>`) : row('Location', esc(d.location)),
  ]);

  const body = `
    <p style="color:#333;font-size:15px">Dear <strong>${esc(d.candidateName)}</strong>,</p>
    <p style="color:#555;font-size:14px;line-height:1.7">
      Your interview for the <strong>${esc(d.jobTitle)}</strong> position at <strong>${esc(d.companyName)}</strong>
      has been <strong style="color:#1565c0">rescheduled</strong>. Please note the updated date and time below.
    </p>
    ${details}
    ${d.rescheduleReason ? `<div class="note"><strong>Reason for rescheduling:</strong><br/>${esc(d.rescheduleReason)}</div>` : ''}
    ${instructionList(d, isOnline ? ONLINE_DEFAULTS : OFFLINE_DEFAULTS)}`;

  return { subject, html: shell({ accent: '#1a73e8', title: 'Interview Rescheduled', body, footerNote: contactFooter(d) }) };
};

/* ── Cancellation ───────────────────────────────────────────────────────────── */
const interviewCancellationEmail = (d) => {
  const subject = `Interview Cancelled – ${d.jobTitle || 'Position'} – ${d.companyName || 'Company'}`;

  const details = detailsTable([
    row('Candidate', esc(d.candidateName)),
    row('Job Position', esc(d.jobTitle)),
    row('Company', esc(d.companyName)),
    row('Scheduled Date', esc(fmtDate(d.interviewDate))),
    row('Scheduled Time', esc(fmtTime(d.interviewTime))),
  ]);

  const body = `
    <p style="color:#333;font-size:15px">Dear <strong>${esc(d.candidateName)}</strong>,</p>
    <p style="color:#555;font-size:14px;line-height:1.7">
      We regret to inform you that your interview for the <strong>${esc(d.jobTitle)}</strong> position at
      <strong>${esc(d.companyName)}</strong> has been <strong style="color:#dc3545">cancelled</strong>.
    </p>
    ${details}
    ${d.cancellationReason ? `<div class="note"><strong>Reason for cancellation:</strong><br/>${esc(d.cancellationReason)}</div>` : ''}
    <p style="color:#555;font-size:14px;line-height:1.6">
      We apologise for the inconvenience. If the interview is rescheduled you will receive a new invitation by email
      and in your candidate dashboard.
    </p>`;

  return {
    subject,
    html: shell({ accent: '#dc3545', title: 'Interview Cancelled', body, footerNote: contactFooter(d) }),
  };
};

/* ── 24-hour reminder ───────────────────────────────────────────────────────── */
const interviewReminderEmail = (d) => {
  const isOnline = d.mode === 'online';
  const subject = `Reminder: Interview Tomorrow – ${d.jobTitle || 'Position'} – ${d.companyName || 'Company'}`;

  const details = detailsTable([
    row('Candidate', esc(d.candidateName)),
    row('Job Position', esc(d.jobTitle)),
    row('Company', esc(d.companyName)),
    row('Interview Type', isOnline ? 'Online' : 'Offline'),
    row('Date', esc(fmtDate(d.interviewDate))),
    row('Time', esc(fmtTime(d.interviewTime))),
    row('Duration', esc(fmtDuration(d.duration))),
    isOnline
      ? row('Platform', esc(d.meetingPlatform || 'Google Meet'))
      : row('Location', esc(d.location)),
    !isOnline && d.room ? row('Room / Floor', esc(d.room)) : '',
    !isOnline && d.contactPerson ? row('Contact Person', esc(d.contactPerson)) : '',
    !isOnline && d.contactNumber ? row('Contact Number', esc(d.contactNumber)) : '',
  ]);

  const cta = isOnline && d.meetingLink
    ? `<div style="text-align:center;margin:20px 0">
         <a class="cta" href="${esc(d.meetingLink)}" target="_blank" rel="noopener">Join ${esc(d.meetingPlatform || 'Google Meet')}</a>
       </div>`
    : '';

  const body = `
    <p style="color:#333;font-size:15px">Dear <strong>${esc(d.candidateName)}</strong>,</p>
    <p style="color:#555;font-size:14px;line-height:1.7">
      This is a friendly reminder that your interview for the <strong>${esc(d.jobTitle)}</strong> position at
      <strong>${esc(d.companyName)}</strong> is scheduled for <strong>tomorrow</strong>.
    </p>
    ${details}
    ${cta}
    ${instructionList(d, isOnline ? ONLINE_DEFAULTS : OFFLINE_DEFAULTS)}`;

  return { subject, html: shell({ accent: '#ff8f00', title: 'Interview Reminder', body, footerNote: contactFooter(d) }) };
};

module.exports = {
  interviewInvitationEmail,
  interviewRescheduleEmail,
  interviewCancellationEmail,
  interviewReminderEmail,
  fmtDate,
  fmtTime,
  fmtDuration,
};
