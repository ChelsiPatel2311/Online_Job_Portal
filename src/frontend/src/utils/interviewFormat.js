// Shared interview date/time/countdown helpers for the frontend.
// Mirrors the backend email formatting so the preview matches the real email.

export const fmtInterviewDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

export const fmtInterviewTime = (t) => {
  if (!t) return '';
  const [h, m] = String(t).split(':').map(Number);
  if (Number.isNaN(h)) return String(t);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m || 0).padStart(2, '0')} ${suffix}`;
};

export const fmtDuration = (mins) => {
  if (!mins) return '';
  if (mins < 60) return `${mins} minutes`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} hr ${m} min` : `${h} hour${h > 1 ? 's' : ''}`;
};

// Build a real Date from a stored date value + "HH:MM" time (server-local merge).
export const interviewStart = (interviewDate, interviewTime) => {
  const base = new Date(interviewDate);
  if (Number.isNaN(base.getTime())) return null;
  const [h, m] = String(interviewTime || '00:00').split(':').map(Number);
  base.setHours(h || 0, m || 0, 0, 0);
  return base;
};

// Countdown broken into days/hours/minutes/seconds; `started` once time <= 0.
export const countdownParts = (start, now = Date.now()) => {
  if (!start) return null;
  const diff = start.getTime() - now;
  if (diff <= 0) {
    return { started: true, days: 0, hours: 0, minutes: 0, seconds: 0, total: diff };
  }
  return {
    started: false,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
    total: diff,
  };
};

export const pad2 = (n) => String(n).padStart(2, '0');

// Google Calendar template URL (no OAuth) for an interview.
export const googleCalendarUrl = (iv) => {
  const start = interviewStart(iv.interviewDate, iv.interviewTime);
  if (!start) return '';
  const end = new Date(start.getTime() + (Number(iv.duration) || 30) * 60000);
  const toUtc = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const location = iv.mode === 'online' ? (iv.meetingLink || '') : [iv.companyName, iv.location, iv.room].filter(Boolean).join(', ');
  const details = iv.mode === 'online' && iv.meetingLink
    ? `Join here: ${iv.meetingLink}`
    : [iv.location, iv.room && `Room/Floor: ${iv.room}`, iv.contactPerson && `Contact: ${iv.contactPerson}`, iv.contactNumber].filter(Boolean).join('\n');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Interview – ${iv.jobTitle || 'Position'} – ${iv.companyName || ''}`.trim(),
    dates: `${toUtc(start)}/${toUtc(end)}`,
    details,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

// ICS text for offline download / "Add to Calendar" fallback.
export const buildIcs = (iv) => {
  const start = interviewStart(iv.interviewDate, iv.interviewTime);
  if (!start) return '';
  const end = new Date(start.getTime() + (Number(iv.duration) || 30) * 60000);
  const toUtc = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = (s) => String(s || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  const location = iv.mode === 'online' ? (iv.meetingLink || '') : [iv.companyName, iv.location, iv.room].filter(Boolean).join(', ');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Smart Career Portal//Interviews//EN',
    'BEGIN:VEVENT',
    `UID:${iv._id || Date.now()}@smartcareerportal`,
    `DTSTAMP:${toUtc(new Date())}`,
    `DTSTART:${toUtc(start)}`,
    `DTEND:${toUtc(end)}`,
    `SUMMARY:${esc(`Interview – ${iv.jobTitle || 'Position'} – ${iv.companyName || ''}`.trim())}`,
    `LOCATION:${esc(location)}`,
    `DESCRIPTION:${esc(iv.mode === 'online' && iv.meetingLink ? `Join: ${iv.meetingLink}` : (iv.instructions || ''))}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n');
};

export const downloadIcs = (iv, filename) => {
  const ics = buildIcs(iv);
  if (!ics) return;
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || 'interview.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const STATUS_META = {
  scheduled:   { label: 'Scheduled',   bg: '#e3f2fd', color: '#1565c0' },
  rescheduled: { label: 'Rescheduled', bg: '#fff3e0', color: '#e65100' },
  completed:   { label: 'Completed',   bg: '#e8f5e9', color: '#1b5e20' },
  cancelled:   { label: 'Cancelled',   bg: '#ffebee', color: '#b71c1c' },
  'no-show':   { label: 'No Show',     bg: '#f3e5f5', color: '#6a1b9a' },
};
