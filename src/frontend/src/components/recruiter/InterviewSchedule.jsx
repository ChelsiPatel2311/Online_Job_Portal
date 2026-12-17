import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import {
  fmtInterviewDate, fmtInterviewTime, fmtDuration, STATUS_META,
} from '../../utils/interviewFormat';

/* ── Style tokens (match existing dashboard design system) ─────────────────── */
const input = {
  width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px',
  padding: '10px 14px', fontSize: '14px', outline: 'none', fontFamily: 'inherit',
  boxSizing: 'border-box', background: '#fff',
};
const label = { display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '13px', color: '#333' };
const grad = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
const primaryBtn = { background: grad, color: '#fff', border: 'none', padding: '11px 22px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' };
const ghostBtn = { background: '#f5f5f5', color: '#333', border: 'none', padding: '11px 22px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' };

const emptyForm = {
  applicationId: '', mode: 'online', interviewDate: '', interviewTime: '',
  duration: 30, meetingPlatform: 'Google Meet', meetingLink: '',
  companyName: '', location: '', contactPerson: '', contactNumber: '',
  room: '', instructions: '',
};

const MODE_TOGGLE = (active) => ({
  flex: 1, padding: '12px', borderRadius: '8px', border: 'none', cursor: 'pointer',
  fontWeight: '700', fontSize: '14px',
  background: active ? grad : '#eef0f4', color: active ? '#fff' : '#666',
});

/* ── Small presentational helpers ──────────────────────────────────────────── */
const StatusBadge = ({ status }) => {
  const s = STATUS_META[status] || { label: status, bg: '#f5f5f5', color: '#333' };
  return (
    <span style={{ ...s, padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '700', whiteSpace: 'nowrap' }}>
      {s.label}
    </span>
  );
};

const Modal = ({ title, children, onClose }) => (
  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px' }}>
    <div style={{ background: '#fff', borderRadius: '16px', maxWidth: '520px', width: '100%', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid #eee', position: 'sticky', top: 0, background: '#fff' }}>
        <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '800', color: '#1a1a2e' }}>{title}</h3>
        <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#999', lineHeight: 1 }}>×</button>
      </div>
      <div style={{ padding: '24px' }}>{children}</div>
    </div>
  </div>
);

/* ── AI Question Generator panel ───────────────────────────────────────────── */
const AiQuestionsPanel = ({ jobId, selected, onChange }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

  const generate = async () => {
    if (!jobId) { setError('Select a job first.'); return; }
    setLoading(true); setError('');
    try {
      const res = await axiosInstance.post('/interviews/ai/questions', { jobId });
      const d = res.data.data || {};
      setData(d);
      // Prefer Q&A pairs (question + model answer); plain groups are the fallback.
      const all = (d.qaItems && d.qaItems.length)
        ? d.qaItems.map((item) => ({ question: item.question, answer: item.answer || '' }))
        : [
            ...(d.technical || []), ...(d.roleSpecific || []),
            ...(d.behavioral || []), ...(d.hr || []),
          ].map((q) => ({ question: q, answer: '' }));
      onChange(all);
      setOpen(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate questions.');
    } finally { setLoading(false); }
  };

  // Items are {question, answer} objects — answers are recruiter-only.
  const keyOf = (item) => (typeof item === 'string' ? item : item?.question || '');
  const toggle = (item) => {
    const k = keyOf(item);
    const has = selected.some((x) => keyOf(x) === k);
    onChange(has ? selected.filter((x) => keyOf(x) !== k) : [...selected, item]);
  };

  const qaList = data?.qaItems || [];
  const groups = data ? [
    ['Technical', data.technical], ['Role-specific', data.roleSpecific],
    ['Behavioral', data.behavioral], ['HR', data.hr],
  ] : [];

  return (
    <div style={{ border: '1px solid #e8eaf0', borderRadius: '12px', padding: '16px 18px', background: '#faf9ff', marginBottom: '18px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>🤖 AI Interview Questions</div>
          <div style={{ color: '#666', fontSize: '12px', marginTop: '2px' }}>
            Generate questions with model answers for this role. Answers stay recruiter-only — candidates never see them.
          </div>
        </div>
        <button onClick={generate} disabled={loading} style={{ ...primaryBtn, opacity: loading ? 0.6 : 1 }}>
          {loading ? 'Generating…' : data ? 'Regenerate' : 'Generate Questions + Answers'}
        </button>
      </div>

      {error && <div style={{ background: '#ffebee', color: '#c62828', padding: '8px 12px', borderRadius: '6px', marginTop: '12px', fontSize: '13px' }}>{error}</div>}

      {data && (
        <div style={{ marginTop: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <button onClick={() => setOpen(!open)} style={{ background: 'none', border: 'none', color: '#667eea', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}>
              {open ? 'Hide' : 'Show'} suggested questions
            </button>
            <span style={{ fontSize: '12px', color: '#888' }}>{selected.length} selected</span>
          </div>
          {open && (qaList.length ? (
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', color: '#764ba2', marginBottom: '6px' }}>
                Questions with model answers
              </div>
              {qaList.map((item) => (
                <div key={item.question} style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '2px 0', fontSize: '13px', color: '#333', cursor: 'pointer' }}>
                    <input type="checkbox" checked={selected.some((x) => keyOf(x) === item.question)} onChange={() => toggle(item)} style={{ marginTop: '2px' }} />
                    <span>{item.question}</span>
                  </label>
                  {item.answer && (
                    <div style={{ marginLeft: '26px', background: '#fff', border: '1px solid #e8eaf0', borderLeft: '3px solid #764ba2', borderRadius: '6px', padding: '8px 10px', fontSize: '12px', color: '#555' }}>
                      <div>{item.answer}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : groups.map(([gname, qs]) => (qs && qs.length) ? (
            <div key={gname} style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', color: '#764ba2', marginBottom: '6px' }}>{gname}</div>
              {qs.map((q) => (
                <label key={q} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '6px 0', fontSize: '13px', color: '#333', cursor: 'pointer' }}>
                  <input type="checkbox" checked={selected.some((x) => keyOf(x) === q)} onChange={() => toggle(q)} style={{ marginTop: '2px' }} />
                  <span>{q}</span>
                </label>
              ))}
            </div>
          ) : null))}
          <div style={{ fontSize: '11px', color: '#999', fontStyle: 'italic' }}>{data.note}</div>
        </div>
      )}

      {selected.length > 0 && (
        <div style={{ marginTop: '14px', borderTop: '1px dashed #e1e4e8', paddingTop: '12px' }}>
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#333', marginBottom: '6px' }}>Attached to this interview ({selected.length})</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {selected.map((q, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  value={keyOf(q)}
                  onChange={(e) => onChange(selected.map((x, j) => (j === i
                    ? { ...(typeof x === 'object' && x ? x : { answer: '' }), question: e.target.value }
                    : x)))}
                  style={{ ...input, padding: '7px 10px', fontSize: '13px' }}
                />

                <button onClick={() => onChange(selected.filter((_, j) => j !== i))} style={{ background: '#ffebee', color: '#c62828', border: 'none', borderRadius: '6px', padding: '7px 10px', cursor: 'pointer', fontSize: '13px', fontWeight: '700' }}>Remove</button>
              </div>
            ))}
          </div>
          <button onClick={() => onChange([...selected, { question: '', answer: '' }])} style={{ marginTop: '8px', background: '#f0f0ff', color: '#667eea', border: 'none', borderRadius: '6px', padding: '7px 14px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>+ Add question</button>
        </div>
      )}
    </div>
  );
};

/* ── Invitation Preview ────────────────────────────────────────────────────── */
const InvitationPreview = ({ form, candidate, jobTitle, companyName, onEdit, onSend, sending }) => {
  const isOnline = form.mode === 'online';
  const rows = [
    ['Candidate', candidate?.fullName],
    ['Job Position', jobTitle],
    ['Company', companyName],
    ['Interview Type', isOnline ? 'Online' : 'Offline'],
    ['Date', form.interviewDate ? fmtInterviewDate(form.interviewDate) : ''],
    ['Time', form.interviewTime ? fmtInterviewTime(form.interviewTime) : ''],
    ['Duration', form.duration ? fmtDuration(Number(form.duration)) : ''],
    isOnline ? ['Platform', form.meetingPlatform || 'Google Meet'] : ['Company Location', form.location],
    !isOnline && form.room ? ['Room / Floor', form.room] : null,
    !isOnline && form.contactPerson ? ['Contact Person', form.contactPerson] : null,
    !isOnline && form.contactNumber ? ['Contact Number', form.contactNumber] : null,
  ].filter((r) => r && r[1]);

  return (
    <div style={{ border: '1px solid #e8eaf0', borderRadius: '12px', overflow: 'hidden' }}>
      <div style={{ background: grad, padding: '22px', textAlign: 'center' }}>
        <div style={{ color: '#fff', fontSize: '19px', fontWeight: '800' }}>Interview Invitation</div>
        <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '12px', marginTop: '4px' }}>
          Subject: Interview Invitation – {jobTitle || 'Position'} – {companyName || 'Company'}
        </div>
      </div>
      <div style={{ padding: '24px', background: '#fff' }}>
        <p style={{ color: '#333', fontSize: '15px', margin: '0 0 10px' }}>Dear <strong>{candidate?.fullName || 'Candidate'}</strong>,</p>
        <p style={{ color: '#555', fontSize: '14px', lineHeight: 1.7, margin: '0 0 14px' }}>
          Congratulations! After reviewing your application you have been <strong style={{ color: '#e65100' }}>shortlisted</strong> for the
          {' '}<strong>{jobTitle}</strong> position at <strong>{companyName}</strong>. Your {isOnline ? 'online' : 'in-person'} interview details are below.
        </p>
        <table style={{ width: '100%', borderCollapse: 'collapse', background: '#f8f9ff', borderLeft: '4px solid #667eea', borderRadius: '8px', margin: '14px 0' }}>
          <tbody>
            {rows.map(([k, v]) => (
              <tr key={k}>
                <td style={{ padding: '7px 14px', color: '#666', fontSize: '13px', width: '170px', verticalAlign: 'top' }}>{k}</td>
                <td style={{ padding: '7px 14px', color: '#1a1a2e', fontSize: '14px', fontWeight: '700', verticalAlign: 'top', wordBreak: 'break-word' }}>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {isOnline && form.meetingLink && (
          <div style={{ textAlign: 'center', margin: '16px 0' }}>
            <span style={{ display: 'inline-block', background: 'linear-gradient(135deg,#1a73e8,#0b57d0)', color: '#fff', padding: '12px 26px', borderRadius: '8px', fontWeight: '700', fontSize: '14px' }}>
              Join {form.meetingPlatform || 'Google Meet'}
            </span>
            <div style={{ fontSize: '12px', color: '#999', marginTop: '8px', wordBreak: 'break-all' }}>{form.meetingLink}</div>
          </div>
        )}
        {form.instructions && (
          <div style={{ background: '#f0f0ff', borderRadius: '8px', padding: '14px 18px', margin: '14px 0', fontSize: '13.5px', color: '#444', lineHeight: 1.7 }}>
            <strong style={{ color: '#1a1a2e' }}>Instructions</strong>
            <ul style={{ margin: '8px 0 0', paddingLeft: '20px' }}>
              {form.instructions.split(/\n+/).filter(Boolean).map((line, i) => <li key={i}>{line}</li>)}
            </ul>
          </div>
        )}
      </div>
      <div style={{ padding: '16px 24px', borderTop: '1px solid #eee', display: 'flex', gap: '12px', justifyContent: 'flex-end', background: '#fafafa' }}>
        <button onClick={onEdit} style={ghostBtn}>← Edit Details</button>
        <button onClick={onSend} disabled={sending} style={{ ...primaryBtn, opacity: sending ? 0.6 : 1 }}>
          {sending ? 'Sending…' : 'Send Invitation ✉️'}
        </button>
      </div>
    </div>
  );
};

/* ── Reschedule / Cancel dialogs ───────────────────────────────────────────── */
const RescheduleDialog = ({ interview, onClose, onDone }) => {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!date || !time) { setError('New date and time are required.'); return; }
    setBusy(true); setError('');
    try {
      const res = await axiosInstance.put(`/interviews/${interview._id}/reschedule`, { interviewDate: date, interviewTime: time, reason });
      onDone(res.data?.message || 'Interview rescheduled.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reschedule.');
      setBusy(false);
    }
  };

  return (
    <Modal title="Reschedule Interview" onClose={onClose}>
      <p style={{ color: '#666', fontSize: '13px', marginBottom: '16px' }}>
        Current: <strong>{fmtInterviewDate(interview.interviewDate)}</strong> at <strong>{fmtInterviewTime(interview.interviewTime)}</strong>.
        The candidate will be notified by email and in-app.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
        <div><label style={label}>New Date *</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]} style={input} /></div>
        <div><label style={label}>New Time *</label><input type="time" value={time} onChange={(e) => setTime(e.target.value)} style={input} /></div>
      </div>
      <div style={{ marginBottom: '16px' }}><label style={label}>Reason (optional)</label><textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} placeholder="e.g. Recruiter availability changed" style={input} /></div>
      {error && <div style={{ background: '#ffebee', color: '#c62828', padding: '8px 12px', borderRadius: '6px', marginBottom: '12px', fontSize: '13px' }}>{error}</div>}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
        <button onClick={onClose} style={ghostBtn}>Cancel</button>
        <button onClick={submit} disabled={busy} style={{ ...primaryBtn, opacity: busy ? 0.6 : 1 }}>{busy ? 'Saving…' : 'Reschedule'}</button>
      </div>
    </Modal>
  );
};

const CancelDialog = ({ interview, onClose, onDone }) => {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setBusy(true); setError('');
    try {
      const res = await axiosInstance.put(`/interviews/${interview._id}/cancel`, { reason });
      onDone(res.data?.message || 'Interview cancelled.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel.');
      setBusy(false);
    }
  };

  return (
    <Modal title="Cancel Interview" onClose={onClose}>
      <p style={{ color: '#555', fontSize: '14px', lineHeight: 1.6, marginBottom: '16px' }}>
        Are you sure you want to cancel the interview for <strong>{interview.candidateId?.fullName || 'this candidate'}</strong>
        {' '}({interview.jobTitle}) on <strong>{fmtInterviewDate(interview.interviewDate)}</strong>? The candidate will be notified by email and in-app.
      </p>
      <div style={{ marginBottom: '16px' }}><label style={label}>Reason (optional)</label><textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} placeholder="e.g. Position put on hold" style={input} /></div>
      {error && <div style={{ background: '#ffebee', color: '#c62828', padding: '8px 12px', borderRadius: '6px', marginBottom: '12px', fontSize: '13px' }}>{error}</div>}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
        <button onClick={onClose} style={ghostBtn}>Keep Interview</button>
        <button onClick={submit} disabled={busy} style={{ background: '#dc3545', color: '#fff', border: 'none', padding: '11px 22px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '14px', opacity: busy ? 0.6 : 1 }}>{busy ? 'Cancelling…' : 'Yes, Cancel Interview'}</button>
      </div>
    </Modal>
  );
};

/* ── Main component ────────────────────────────────────────────────────────── */
const InterviewSchedule = ({ scheduleRequest, onRequestHandled }) => {
  const [interviews, setInterviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [toast, setToast] = useState(null);
  const [rescheduleFor, setRescheduleFor] = useState(null);
  const [cancelFor, setCancelFor] = useState(null);

  // Schedule flow
  const [step, setStep] = useState('idle'); // idle | form | preview
  const [form, setForm] = useState(emptyForm);
  const [questions, setQuestions] = useState([]);
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [activeJobId, setActiveJobId] = useState('');
  const [candidates, setCandidates] = useState([]); // from scheduleRequest
  const [jobs, setJobs] = useState([]); // recruiter's own job posts
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 4000); };

  const fetchInterviews = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`/interviews/recruiter/interviews?filter=${filter}`);
      const d = res.data.data || {};
      setInterviews(d.interviews || []);
      setStats(d.stats || null);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load interviews', 'error');
    } finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { fetchInterviews(); }, [fetchInterviews]);

  const fetchJobs = useCallback(async () => {
    try {
      const res = await axiosInstance.get('/jobs/recruiter/jobs');
      const list = res.data?.data?.jobs || res.data?.data || [];
      setJobs(Array.isArray(list) ? list : []);
    } catch { /* recruiter job list unavailable */ }
  }, []);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  // Enter the schedule form when the candidate list hands off a request.
  useEffect(() => {
    if (!scheduleRequest) return;
    setStep('form');
    setActiveJobId(scheduleRequest.jobId || '');
    setJobTitle(scheduleRequest.jobTitle || '');
    setCompanyName(scheduleRequest.companyName || '');
    setCandidates(scheduleRequest.candidates || []);
    setQuestions([]);
    setError('');
    const first = (scheduleRequest.candidates || [])[0];
    setForm({
      ...emptyForm,
      applicationId: first?.applicationId || '',
      companyName: scheduleRequest.companyName || '',
    });
    onRequestHandled?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scheduleRequest]);

  const openManualForm = () => {
    setStep('form');
    setActiveJobId(''); setJobTitle(''); setCompanyName(''); setCandidates([]);
    setQuestions([]); setError('');
    setForm(emptyForm);
    if (!jobs.length) fetchJobs();
  };

  // Load eligible students / job seekers for the selected job via the AI shortlist endpoint.
  const loadCandidatesForJob = async (jobId) => {
    setActiveJobId(jobId);
    setCandidates([]);
    setQuestions([]);
    setForm((f) => ({ ...f, applicationId: '' }));
    if (!jobId) { setJobTitle(''); setCompanyName(''); return; }
    try {
      setLoadingCandidates(true);
      const res = await axiosInstance.post('/interviews/ai/shortlist', { jobId });
      const d = res.data?.data || {};
      const job = d.job || {};
      setJobTitle(job.title || '');
      setCompanyName(job.companyName || '');
      setForm((f) => ({ ...f, companyName: job.companyName || f.companyName }));
      const list = (d.candidates || []).map((c) => ({
        applicationId: c.applicationId,
        candidateId: c.candidate?._id,
        fullName: c.candidate?.fullName || 'Unknown',
        email: c.candidate?.email || '',
        candidateType: c.candidate?.candidateType || '',
        matchScore: c.ai?.matchScore,
      }));
      setCandidates(list);
      if (!list.length) setError('No applicants have applied to this job yet.');
      else setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load candidates for this job.');
    } finally { setLoadingCandidates(false); }
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const selectedCandidate = candidates.find((c) => c.applicationId === form.applicationId);

  const validateForm = () => {
    const errs = [];
    if (!form.applicationId) errs.push('Select a candidate.');
    if (!form.interviewDate) errs.push('Interview date is required.');
    if (!form.interviewTime) errs.push('Interview time is required.');
    if (form.duration && (Number(form.duration) < 5 || Number(form.duration) > 480)) errs.push('Duration must be 5–480 minutes.');
    if (form.interviewDate && form.interviewTime) {
      const when = new Date(`${form.interviewDate}T${form.interviewTime}`);
      if (when.getTime() < Date.now()) errs.push('Interview cannot be in the past.');
    }
    if (form.mode === 'online' && !/^https:\/\/[^\s]+$/i.test(form.meetingLink || '')) errs.push('Enter a valid meeting link (https://…).');
    if (form.mode === 'offline') {
      if (!form.companyName.trim()) errs.push('Company name is required for offline interviews.');
      if (!form.location.trim()) errs.push('Location is required for offline interviews.');
    }
    return errs;
  };

  const goToPreview = () => {
    const errs = validateForm();
    if (errs.length) { setError(errs.join(' ')); return; }
    setError('');
    setStep('preview');
  };

  const sendInvitation = async () => {
    setSending(true); setError('');
    try {
      const payload = {
        applicationId: form.applicationId,
        mode: form.mode,
        interviewDate: form.interviewDate,
        interviewTime: form.interviewTime,
        duration: Number(form.duration) || 30,
        instructions: form.instructions,
        questions: questions.map((q) => (typeof q === 'string' ? q : q.question)).filter(Boolean),
        qaItems: questions
          .map((q) => (typeof q === 'string' ? { question: q, answer: '' } : q))
          .filter((q) => q && q.question),
      };
      if (form.mode === 'online') {
        payload.meetingPlatform = form.meetingPlatform || 'Google Meet';
        payload.meetingLink = form.meetingLink.trim();
      } else {
        payload.companyName = form.companyName.trim();
        payload.location = form.location.trim();
        payload.contactPerson = form.contactPerson;
        payload.contactNumber = form.contactNumber;
        payload.room = form.room;
      }
      if (selectedCandidate?.matchScore !== undefined) payload.aiMatchScore = selectedCandidate.matchScore;

      const res = await axiosInstance.post('/interviews', payload);
      showToast(res.data?.message || 'Interview scheduled and invitation sent.', 'success');
      setStep('idle');
      setForm(emptyForm); setQuestions([]); setCandidates([]); setActiveJobId(''); setJobTitle(''); setCompanyName('');
      fetchInterviews();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to schedule interview.');
    } finally { setSending(false); }
  };

  const onRescheduled = (msg) => { setRescheduleFor(null); showToast(msg, 'success'); fetchInterviews(); };
  const onCancelled = (msg) => { setCancelFor(null); showToast(msg, 'success'); fetchInterviews(); };

  const FILTERS = [
    { key: 'all', label: 'All' }, { key: 'upcoming', label: 'Upcoming' },
    { key: 'completed', label: 'Completed' }, { key: 'cancelled', label: 'Cancelled' },
    { key: 'online', label: 'Online' }, { key: 'offline', label: 'Offline' },
  ];

  return (
    <div>
      {toast && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 9998, background: toast.type === 'error' ? '#dc3545' : '#28a745', color: '#fff', borderRadius: '12px', padding: '14px 20px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)', maxWidth: '380px', fontSize: '14px', fontWeight: '600' }}>
          {toast.msg}
        </div>
      )}

      {/* Header / actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1a1a2e', margin: 0 }}>Interview Management</h2>
        {step === 'idle' && <button onClick={openManualForm} style={primaryBtn}>+ Schedule Interview</button>}
        {step !== 'idle' && <button onClick={() => setStep('idle')} style={ghostBtn}>← Back to Interviews</button>}
      </div>

      {/* Stats */}
      {stats && step === 'idle' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: '12px', marginBottom: '20px' }}>
          {[
            ['Total', stats.total, '#667eea'], ['Upcoming', stats.upcoming, '#1565c0'],
            ['Completed', stats.completed, '#1b5e20'], ['Cancelled', stats.cancelled, '#b71c1c'],
            ['Online', stats.online, '#00897b'], ['Offline', stats.offline, '#e65100'],
          ].map(([lbl, val, col]) => (
            <div key={lbl} style={{ background: '#fff', border: '1px solid #e8eaf0', borderLeft: `4px solid ${col}`, borderRadius: '10px', padding: '14px' }}>
              <div style={{ fontSize: '24px', fontWeight: '800', color: col }}>{val ?? 0}</div>
              <div style={{ fontSize: '12px', color: '#888', fontWeight: '600' }}>{lbl}</div>
            </div>
          ))}
        </div>
      )}

      {/* ── SCHEDULE FORM ── */}
      {step === 'form' && (
        <div style={{ background: '#f8f9ff', border: '1px solid #e8eaf0', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1a1a2e', marginBottom: '4px' }}>Schedule Interview</h3>
          <p style={{ color: '#666', fontSize: '13px', marginBottom: '18px' }}>
            {jobTitle ? <>Position: <strong>{jobTitle}</strong>{companyName ? <> · {companyName}</> : null}</> : 'Complete the details below, then preview and send the invitation.'}
          </p>

          {/* Job */}
          <div style={{ marginBottom: '16px' }}>
            <label style={label}>Job Position *</label>
            <select value={activeJobId} onChange={(e) => loadCandidatesForJob(e.target.value)} style={input}>
              <option value="">-- Select a job --</option>
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>{j.title}{j.companyName ? ` — ${j.companyName}` : ''}</option>
              ))}
            </select>
          </div>

          {/* Candidate */}
          <div style={{ marginBottom: '16px' }}>
            <label style={label}>Candidate *</label>
            <select
              value={form.applicationId}
              onChange={(e) => set('applicationId', e.target.value)}
              disabled={!activeJobId || loadingCandidates || candidates.length === 0}
              style={{ ...input, opacity: (!activeJobId || loadingCandidates || candidates.length === 0) ? 0.6 : 1 }}>
              <option value="">
                {loadingCandidates ? 'Loading applicants…'
                  : !activeJobId ? 'Select a job first'
                  : candidates.length === 0 ? 'No applicants for this job'
                  : '-- Select a candidate --'}
              </option>
              {candidates.map((c) => (
                <option key={c.applicationId} value={c.applicationId}>
                  {c.fullName} — {c.candidateType}{c.matchScore !== undefined ? ` (AI ${c.matchScore}%)` : ''}
                </option>
              ))}
            </select>
            {activeJobId && !loadingCandidates && candidates.length > 0 && (
              <div style={{ color: '#888', fontSize: '12px', marginTop: '6px' }}>
                {candidates.length} applicant{candidates.length === 1 ? '' : 's'} · students and job seekers who applied to this position
              </div>
            )}
          </div>

          {/* AI questions */}
          <AiQuestionsPanel jobId={activeJobId} selected={questions} onChange={setQuestions} />

          {/* Mode toggle */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '18px' }}>
            <button type="button" onClick={() => set('mode', 'online')} style={MODE_TOGGLE(form.mode === 'online')}>🌐 Online</button>
            <button type="button" onClick={() => set('mode', 'offline')} style={MODE_TOGGLE(form.mode === 'offline')}>🏢 Offline</button>
          </div>

          {/* Date / Time / Duration */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '16px' }}>
            <div><label style={label}>Date *</label><input type="date" value={form.interviewDate} onChange={(e) => set('interviewDate', e.target.value)} min={new Date().toISOString().split('T')[0]} style={input} /></div>
            <div><label style={label}>Time *</label><input type="time" value={form.interviewTime} onChange={(e) => set('interviewTime', e.target.value)} style={input} /></div>
            <div><label style={label}>Duration (min)</label><input type="number" min="5" max="480" value={form.duration} onChange={(e) => set('duration', e.target.value)} style={input} /></div>
          </div>

          {/* Online fields */}
          {form.mode === 'online' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '14px', marginBottom: '16px' }}>
              <div>
                <label style={label}>Platform</label>
                <select value={form.meetingPlatform} onChange={(e) => set('meetingPlatform', e.target.value)} style={input}>
                  <option>Google Meet</option><option>Zoom</option><option>Microsoft Teams</option><option>Other</option>
                </select>
              </div>
              <div>
                <label style={label}>Meeting Link *</label>
                <input value={form.meetingLink} onChange={(e) => set('meetingLink', e.target.value)} placeholder="https://meet.google.com/abc-defg-hij" style={input} />
              </div>
            </div>
          )}

          {/* Offline fields */}
          {form.mode === 'offline' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                <div><label style={label}>Company Name *</label><input value={form.companyName} onChange={(e) => set('companyName', e.target.value)} placeholder="ABC Technologies" style={input} /></div>
                <div><label style={label}>Location *</label><input value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="ABC Technologies, Surat" style={input} /></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                <div><label style={label}>Contact Person</label><input value={form.contactPerson} onChange={(e) => set('contactPerson', e.target.value)} style={input} /></div>
                <div><label style={label}>Contact Number</label><input value={form.contactNumber} onChange={(e) => set('contactNumber', e.target.value)} style={input} /></div>
                <div><label style={label}>Room / Floor</label><input value={form.room} onChange={(e) => set('room', e.target.value)} style={input} /></div>
              </div>
            </>
          )}

          {/* Instructions */}
          <div style={{ marginBottom: '18px' }}>
            <label style={label}>Instructions for candidate (optional, one per line)</label>
            <textarea value={form.instructions} onChange={(e) => set('instructions', e.target.value)} rows={3} placeholder="Join 5 minutes early&#10;Keep your resume handy" style={input} />
          </div>

          {error && <div style={{ background: '#ffebee', color: '#c62828', padding: '10px 14px', borderRadius: '8px', marginBottom: '14px', fontSize: '13px' }}>{error}</div>}

          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={() => setStep('idle')} style={ghostBtn}>Cancel</button>
            <button onClick={goToPreview} style={primaryBtn}>Preview Invitation →</button>
          </div>
        </div>
      )}

      {/* ── PREVIEW ── */}
      {step === 'preview' && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1a1a2e', marginBottom: '14px' }}>Invitation Preview</h3>
          {error && <div style={{ background: '#ffebee', color: '#c62828', padding: '10px 14px', borderRadius: '8px', marginBottom: '14px', fontSize: '13px' }}>{error}</div>}
          <InvitationPreview
            form={form}
            candidate={selectedCandidate ? { fullName: selectedCandidate.fullName, email: selectedCandidate.email } : null}
            jobTitle={jobTitle || (selectedCandidate?.jobTitle)}
            companyName={companyName || form.companyName}
            onEdit={() => setStep('form')}
            onSend={sendInvitation}
            sending={sending}
          />
        </div>
      )}

      {/* ── HISTORY ── */}
      {step === 'idle' && (
        <div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '18px' }}>
            {FILTERS.map((f) => (
              <button key={f.key} onClick={() => setFilter(f.key)} style={{
                padding: '6px 16px', borderRadius: '16px', fontSize: '12px', fontWeight: '700', cursor: 'pointer',
                border: filter === f.key ? '2px solid #667eea' : '2px solid transparent',
                background: filter === f.key ? '#f0f0ff' : '#f5f5f5', color: filter === f.key ? '#667eea' : '#666',
              }}>{f.label}</button>
            ))}
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>Loading interviews…</div>
          ) : interviews.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '50px', color: '#999', background: '#f8f9ff', borderRadius: '12px', border: '1px dashed #e1e4e8' }}>
              No interviews found for this filter.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {interviews.map((iv) => {
                const isOnline = iv.mode === 'online';
                const canManage = ['scheduled', 'rescheduled'].includes(iv.status);
                return (
                  <div key={iv._id} style={{ background: '#fff', border: '1px solid #e8eaf0', borderLeft: `4px solid ${(STATUS_META[iv.status] || {}).color || '#667eea'}`, borderRadius: '12px', padding: '16px 20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: '220px' }}>
                        <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '15px' }}>{iv.candidateId?.fullName || 'Candidate'}</div>
                        <div style={{ color: '#667eea', fontSize: '13px', fontWeight: '600' }}>{iv.jobTitle}{iv.companyName ? ` · ${iv.companyName}` : ''}</div>
                        <div style={{ color: '#666', fontSize: '13px', marginTop: '6px' }}>
                          📅 {fmtInterviewDate(iv.interviewDate)} &nbsp; 🕐 {fmtInterviewTime(iv.interviewTime)}
                          {iv.duration ? ` · ${fmtDuration(iv.duration)}` : ''} &nbsp; {isOnline ? '🌐 Online' : '🏢 Offline'}
                        </div>
                        {isOnline && iv.meetingLink && (
                          <div style={{ marginTop: '6px' }}>
                            <a href={iv.meetingLink} target="_blank" rel="noopener noreferrer" style={{ color: '#1a73e8', fontSize: '12px', wordBreak: 'break-all' }}>{iv.meetingLink}</a>
                          </div>
                        )}
                        {!isOnline && (iv.location || iv.room) && (
                          <div style={{ color: '#666', fontSize: '12px', marginTop: '6px' }}>📍 {[iv.location, iv.room].filter(Boolean).join(' — ')}</div>
                        )}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                        <StatusBadge status={iv.status} />
                        {canManage && (
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button onClick={() => setRescheduleFor(iv)} style={{ background: '#fff3e0', color: '#e65100', border: '1px solid #ffcc02', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '700' }}>Reschedule</button>
                            <button onClick={() => setCancelFor(iv)} style={{ background: '#ffebee', color: '#c62828', border: '1px solid #ef9a9a', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>Cancel</button>
                          </div>
                        )}
                        {iv.status === 'scheduled' || iv.status === 'rescheduled' ? (
                          <button onClick={async () => { try { await axiosInstance.put(`/interviews/${iv._id}/status`, { status: 'completed' }); showToast('Marked as completed.'); fetchInterviews(); } catch (e) { showToast(e.response?.data?.message || 'Failed', 'error'); } }} style={{ background: '#e8f5e9', color: '#1b5e20', border: '1px solid #a5d6a7', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: '600' }}>Mark Completed</button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {rescheduleFor && <RescheduleDialog interview={rescheduleFor} onClose={() => setRescheduleFor(null)} onDone={onRescheduled} />}
      {cancelFor && <CancelDialog interview={cancelFor} onClose={() => setCancelFor(null)} onDone={onCancelled} />}
    </div>
  );
};

export default InterviewSchedule;
