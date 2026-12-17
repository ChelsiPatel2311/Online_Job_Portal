import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { formatDate, getResumeUrl } from '../../utils/helpers';

const STATUS_STYLES = {
  applied:     { bg: '#e3f2fd', color: '#1565c0', label: 'Applied' },
  shortlisted: { bg: '#fff3e0', color: '#e65100', label: 'Shortlisted' },
  selected:    { bg: '#e8f5e9', color: '#1b5e20', label: 'Selected' },
  rejected:    { bg: '#ffebee', color: '#b71c1c', label: 'Rejected' },
};

const scoreStyle = (score) => {
  if (score >= 75) return { bg: '#e8f5e9', color: '#1b5e20', bar: '#28a745' };
  if (score >= 55) return { bg: '#e3f2fd', color: '#1565c0', bar: '#1a73e8' };
  if (score >= 35) return { bg: '#fff3e0', color: '#e65100', bar: '#ff8f00' };
  return { bg: '#f5f5f5', color: '#666', bar: '#9e9e9e' };
};

const TYPE_STYLES = {
  Student:    { bg: '#ede7f6', color: '#4527a0' },
  'Job Seeker': { bg: '#e0f2f1', color: '#00695c' },
};

/* ── Confirmation Modal ─────────────────────────────────────── */
const ConfirmModal = ({ candidate, newStatus, onConfirm, onCancel }) => {
  const isSelected    = newStatus === 'selected';
  const isShortlisted = newStatus === 'shortlisted';
  const name = candidate?.candidate?.fullName || 'Candidate';
  const email = candidate?.candidate?.email || '';

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.55)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:9999, padding:'20px' }}>
      <div style={{ background:'white', borderRadius:'16px', padding:'32px', maxWidth:'420px', width:'100%', boxShadow:'0 20px 60px rgba(0,0,0,0.25)' }}>
        <div style={{ fontSize:'44px', textAlign:'center', marginBottom:'16px' }}>
          {isSelected ? '🎉' : isShortlisted ? '⭐' : '❌'}
        </div>
        <h3 style={{ fontSize:'18px', fontWeight:'800', color:'#1a1a2e', textAlign:'center', marginBottom:'8px' }}>
          {isSelected ? 'Confirm Selection' : isShortlisted ? 'Confirm Shortlist' : 'Confirm Rejection'}
        </h3>
        <p style={{ color:'#555', fontSize:'14px', textAlign:'center', marginBottom:'8px', lineHeight:'1.6' }}>
          {isSelected
            ? <><strong>{name}</strong> will be marked as <strong>Selected</strong>.<br/>They will receive a congratulations email and in-app notification.</>
            : isShortlisted
            ? <><strong>{name}</strong> will be <strong>Shortlisted</strong>.<br/>They will be notified by email and in-app notification.</>
            : <><strong>{name}</strong> will be <strong>Rejected</strong>.<br/>They will receive a notification.</>
          }
        </p>
        {email && (
          <div style={{ background:'#f8f9ff', border:'1px solid #e8eaf0', borderRadius:'8px', padding:'10px 14px', marginBottom:'20px', textAlign:'center', fontSize:'13px', color:'#667eea', fontWeight:'600' }}>
            Email: {email}
          </div>
        )}
        <div style={{ display:'flex', gap:'12px' }}>
          <button onClick={onCancel} style={{ flex:1, padding:'12px', background:'#f5f5f5', color:'#333', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:'600', fontSize:'14px' }}>Cancel</button>
          <button onClick={onConfirm} style={{ flex:1, padding:'12px', background: isSelected ? '#28a745' : isShortlisted ? '#e65100' : '#dc3545', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:'700', fontSize:'14px' }}>
            {isSelected ? 'Yes, Select' : isShortlisted ? 'Yes, Shortlist' : 'Yes, Reject'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Toast ──────────────────────────────────────────────────── */
const StatusToast = ({ msg, type, onClose }) => (
  <div style={{ position:'fixed', top:'20px', right:'20px', zIndex:9998, background: type==='error'?'#dc3545':type==='selected'?'#28a745':type==='shortlisted'?'#e65100':'#667eea', color:'white', borderRadius:'12px', padding:'14px 20px', boxShadow:'0 8px 24px rgba(0,0,0,0.2)', display:'flex', alignItems:'center', gap:'12px', maxWidth:'380px', animation:'slideIn 0.3s ease' }}>
    <span style={{ fontSize:'22px' }}>{type==='selected'?'🎉':type==='shortlisted'?'⭐':type==='error'?'⚠️':'🤖'}</span>
    <div style={{ flex:1 }}>
      <div style={{ fontWeight:'800', fontSize:'14px', marginBottom:'2px' }}>
        {type==='selected' ? 'Candidate Selected!' : type==='shortlisted' ? 'Candidate Shortlisted!' : type==='error' ? 'Something went wrong' : 'AI Shortlist'}
      </div>
      <div style={{ fontSize:'12px', opacity:0.95 }}>{msg}</div>
    </div>
    <button onClick={onClose} style={{ background:'none', border:'none', color:'white', cursor:'pointer', fontSize:'18px', padding:0 }}>×</button>
  </div>
);

const CandidateList = ({ jobId, job, onScheduleInterview }) => {
  const [candidates,   setCandidates]   = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [analyzing,    setAnalyzing]    = useState(false);
  const [error,        setError]        = useState('');
  const [expandedId,   setExpandedId]   = useState(null);
  const [updating,     setUpdating]     = useState('');
  const [confirmData,  setConfirmData]  = useState(null);
  const [toast,        setToast]        = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selected,     setSelected]     = useState(new Set());

  useEffect(() => {
    setSelected(new Set());
    setExpandedId(null);
    if (jobId) fetchCandidates();
    else setCandidates([]);
  }, [jobId]); // eslint-disable-line

  // Applicants are loaded through the AI shortlist endpoint so every row already
  // carries its match score, matched skills and explanation.
  const fetchCandidates = async () => {
    try {
      setLoading(true); setError('');
      const res = await axiosInstance.post('/interviews/ai/shortlist', { jobId });
      setCandidates(res.data.data?.candidates || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch candidates');
      setCandidates([]);
    } finally { setLoading(false); }
  };

  const showToast = (msg, type) => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4500);
  };

  /* ── Selection ── */
  const toggleSelect = (applicationId) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(applicationId) ? next.delete(applicationId) : next.add(applicationId);
      return next;
    });
  };

  const visibleIds = candidates
    .filter((c) => filterStatus === 'all' || c.applicationStatus === filterStatus)
    .map((c) => c.applicationId);

  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.has(id));

  const toggleSelectAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) visibleIds.forEach((id) => next.delete(id));
      else visibleIds.forEach((id) => next.add(id));
      return next;
    });
  };

  /* ── AI shortlist: select the candidates the AI recommends, never auto-reject ── */
  const runAiShortlist = async () => {
    try {
      setAnalyzing(true); setError('');
      const res = await axiosInstance.post('/interviews/ai/shortlist', { jobId });
      const data = res.data.data || {};
      setCandidates(data.candidates || []);
      const suggested = new Set((data.suggested || []).map(String));
      setSelected(suggested);
      showToast(
        suggested.size
          ? `${suggested.size} candidate(s) recommended by AI (score 55%+). Review the list, then shortlist or schedule interviews.`
          : 'No candidate reached the 55% recommendation threshold. Review the scores manually — AI never rejects candidates.',
        'ai'
      );
    } catch (err) {
      setError(err.response?.data?.message || 'AI analysis failed');
      showToast(err.response?.data?.message || 'AI analysis failed', 'error');
    } finally { setAnalyzing(false); }
  };

  /* ── Mark selected candidates shortlisted (existing application endpoint) ── */
  const confirmStatusChange = async () => {
    if (!confirmData) return;
    const { candidate, newStatus } = confirmData;
    setConfirmData(null);
    try {
      setUpdating(candidate.applicationId);
      await axiosInstance.put(`/applications/${candidate.applicationId}/status`, { applicationStatus: newStatus });
      const name = candidate.candidate?.fullName || 'Candidate';
      const msgs = {
        shortlisted: `${name} has been shortlisted. Email & notification sent.`,
        selected:    `${name} has been selected! Congratulations email sent.`,
        rejected:    `${name} has been rejected. Notification sent.`,
      };
      showToast(msgs[newStatus] || 'Status updated.', newStatus);
      fetchCandidates();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    } finally { setUpdating(''); }
  };

  const shortlistSelected = async () => {
    const targets = candidates.filter(
      (c) => selected.has(c.applicationId) && c.applicationStatus === 'applied'
    );
    if (!targets.length) {
      showToast('Select candidates that are not already shortlisted, rejected or selected.', 'error');
      return;
    }
    setUpdating('bulk');
    let ok = 0;
    for (const c of targets) {
      try {
        await axiosInstance.put(`/applications/${c.applicationId}/status`, { applicationStatus: 'shortlisted' });
        ok += 1;
      } catch { /* keep going — report the count at the end */ }
    }
    setUpdating('');
    showToast(`${ok} of ${targets.length} selected candidate(s) shortlisted. Emails and notifications sent.`, 'shortlisted');
    fetchCandidates();
  };

  /* ── Hand the selection to the interview scheduler ── */
  const scheduleSelected = () => {
    const picked = candidates
      .filter((c) => selected.has(c.applicationId))
      .map((c) => ({
        applicationId: c.applicationId,
        candidateId:   c.candidate._id,
        fullName:      c.candidate.fullName,
        email:         c.candidate.email,
        candidateType: c.candidate.candidateType,
        matchScore:    c.ai.matchScore,
      }));

    if (!picked.length) {
      showToast('Select at least one candidate to schedule an interview.', 'error');
      return;
    }

    onScheduleInterview?.({
      jobId,
      jobTitle:    job?.title || '',
      companyName: job?.companyName || '',
      candidates:  picked,
    });
  };

  const counts = candidates.reduce((acc, c) => {
    acc[c.applicationStatus] = (acc[c.applicationStatus] || 0) + 1;
    return acc;
  }, {});

  const filtered = filterStatus === 'all'
    ? candidates
    : candidates.filter((c) => c.applicationStatus === filterStatus);

  if (loading) return <div style={{ textAlign:'center', padding:'40px', color:'#999' }}>Loading candidates...</div>;

  return (
    <div>
      <style>{`@keyframes slideIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }`}</style>

      {toast && <StatusToast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      {confirmData && (
        <ConfirmModal
          candidate={confirmData.candidate}
          newStatus={confirmData.newStatus}
          onConfirm={confirmStatusChange}
          onCancel={() => setConfirmData(null)}
        />
      )}

      {error && <div style={{ background:'#ffebee', color:'#c62828', padding:'10px 14px', borderRadius:'8px', marginBottom:'16px', fontSize:'13px' }}>{error}</div>}

      {candidates.length === 0 ? (
        <div style={{ textAlign:'center', padding:'60px', color:'#999' }}>
          <p style={{ fontSize:'16px', marginBottom:'8px' }}>No applications yet for this job.</p>
          <p style={{ fontSize:'13px' }}>Applications will appear here once candidates apply.</p>
        </div>
      ) : (
        <div>
          {/* ── Action bar ── */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:'12px', flexWrap:'wrap', marginBottom:'16px', padding:'14px 16px', background:'#f8f9ff', border:'1px solid #e8eaf0', borderRadius:'12px' }}>
            <label style={{ display:'flex', alignItems:'center', gap:'8px', fontSize:'13px', fontWeight:'700', color:'#1a1a2e', cursor:'pointer' }}>
              <input type="checkbox" checked={allVisibleSelected} onChange={toggleSelectAll} style={{ width:'16px', height:'16px', cursor:'pointer' }} />
              Select All {selected.size > 0 && <span style={{ color:'#667eea' }}>({selected.size} selected)</span>}
            </label>
            <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
              <button
                onClick={runAiShortlist}
                disabled={analyzing}
                style={{ background: analyzing ? '#e1e4e8' : 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: analyzing ? '#888' : 'white', border:'none', padding:'9px 16px', borderRadius:'8px', cursor: analyzing ? 'wait' : 'pointer', fontSize:'13px', fontWeight:'700' }}
              >
                {analyzing ? '🤖 Analyzing…' : '🤖 AI Shortlist Candidates'}
              </button>
              <button
                onClick={shortlistSelected}
                disabled={updating === 'bulk' || selected.size === 0}
                style={{ background: selected.size ? '#fff3e0' : '#f5f5f5', color: selected.size ? '#e65100' : '#aaa', border:`1px solid ${selected.size ? '#ffcc02' : '#e1e4e8'}`, padding:'9px 16px', borderRadius:'8px', cursor: selected.size ? 'pointer' : 'not-allowed', fontSize:'13px', fontWeight:'700' }}
              >
                {updating === 'bulk' ? 'Shortlisting…' : '⭐ Shortlist Selected'}
              </button>
              <button
                onClick={scheduleSelected}
                disabled={selected.size === 0}
                style={{ background: selected.size ? 'linear-gradient(135deg,#667eea,#764ba2)' : '#e1e4e8', color: selected.size ? 'white' : '#999', border:'none', padding:'9px 18px', borderRadius:'8px', cursor: selected.size ? 'pointer' : 'not-allowed', fontSize:'13px', fontWeight:'700' }}
              >
                📅 Schedule Interview
              </button>
            </div>
          </div>

          {/* ── Status filters ── */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'18px', flexWrap:'wrap', gap:'12px' }}>
            <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
              {[
                { key:'all',         label:`All (${candidates.length})`,             color:'#667eea', bg:'#f0f0ff' },
                { key:'applied',     label:`Applied (${counts.applied||0})`,         color:'#1565c0', bg:'#e3f2fd' },
                { key:'shortlisted', label:`Shortlisted (${counts.shortlisted||0})`, color:'#e65100', bg:'#fff3e0' },
                { key:'selected',    label:`Selected (${counts.selected||0})`,       color:'#1b5e20', bg:'#e8f5e9' },
                { key:'rejected',    label:`Rejected (${counts.rejected||0})`,       color:'#b71c1c', bg:'#ffebee' },
              ].map(f => (
                <button key={f.key} onClick={() => setFilterStatus(f.key)} style={{ padding:'6px 14px', borderRadius:'16px', border: filterStatus===f.key ? `2px solid ${f.color}` : '2px solid transparent', background: filterStatus===f.key ? f.bg : '#f5f5f5', color: filterStatus===f.key ? f.color : '#666', cursor:'pointer', fontWeight:'700', fontSize:'12px' }}>
                  {f.label}
                </button>
              ))}
            </div>
            <button onClick={fetchCandidates} style={{ background:'none', border:'1px solid #e1e4e8', color:'#667eea', padding:'6px 14px', borderRadius:'8px', cursor:'pointer', fontSize:'12px', fontWeight:'600' }}>Refresh</button>
          </div>

          {filtered.length === 0 && (
            <div style={{ textAlign:'center', padding:'40px', color:'#999', background:'#f8f9ff', borderRadius:'12px', border:'1px dashed #e1e4e8' }}>No {filterStatus} candidates.</div>
          )}

          {filtered.map((c) => {
            const ss = STATUS_STYLES[c.applicationStatus] || { bg:'#f5f5f5', color:'#333', label:'Unknown' };
            const sc = scoreStyle(c.ai.matchScore);
            const typeStyle = TYPE_STYLES[c.candidate.candidateType] || { bg:'#f5f5f5', color:'#555' };
            const isExpanded = expandedId === c.applicationId;
            const isBusy = updating === c.applicationId;
            const status = c.applicationStatus;
            const summary = c.ai.candidateSummary || {};

            return (
              <div key={c.applicationId} style={{ background:'white', border:`1px solid ${selected.has(c.applicationId) ? '#667eea' : status==='selected' ? '#a5d6a7' : status==='shortlisted' ? '#ffcc02' : '#e8eaf0'}`, borderRadius:'12px', marginBottom:'12px', overflow:'hidden', borderLeft:`4px solid ${status==='selected'?'#28a745':status==='shortlisted'?'#e65100':status==='rejected'?'#dc3545':'#667eea'}` }}>

                {status === 'selected' && (
                  <div style={{ background:'linear-gradient(135deg,#28a745,#20c997)', padding:'10px 20px', display:'flex', alignItems:'center', gap:'10px' }}>
                    <span style={{ fontSize:'18px' }}>🎉</span>
                    <span style={{ color:'white', fontWeight:'800', fontSize:'14px' }}>SELECTED — Congratulations email sent to candidate</span>
                  </div>
                )}
                {status === 'shortlisted' && (
                  <div style={{ background:'linear-gradient(135deg,#ff8f00,#ff6f00)', padding:'8px 20px', display:'flex', alignItems:'center', gap:'10px' }}>
                    <span style={{ fontSize:'16px' }}>⭐</span>
                    <span style={{ color:'white', fontWeight:'700', fontSize:'13px' }}>SHORTLISTED — Notification sent to candidate</span>
                  </div>
                )}

                <div style={{ display:'flex', alignItems:'center', gap:'14px', padding:'16px 20px', flexWrap:'wrap' }}>
                  <input
                    type="checkbox"
                    checked={selected.has(c.applicationId)}
                    onChange={() => toggleSelect(c.applicationId)}
                    title="Select candidate"
                    style={{ width:'18px', height:'18px', cursor:'pointer', flexShrink:0 }}
                  />

                  <div style={{ width:'42px', height:'42px', borderRadius:'50%', background:'linear-gradient(135deg,#667eea,#764ba2)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:'800', fontSize:'16px', flexShrink:0 }}>
                    {(c.candidate.fullName || 'C')[0].toUpperCase()}
                  </div>

                  <div style={{ flex:1, minWidth:'180px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'8px', flexWrap:'wrap' }}>
                      <span style={{ fontWeight:'700', color:'#1a1a2e', fontSize:'15px' }}>{c.candidate.fullName || 'Unknown'}</span>
                      <span style={{ ...typeStyle, padding:'2px 10px', borderRadius:'10px', fontSize:'11px', fontWeight:'700' }}>
                        {c.candidate.candidateType}
                      </span>
                    </div>
                    <div style={{ color:'#666', fontSize:'12px' }}>{c.candidate.email || 'N/A'}</div>
                    <div style={{ color:'#888', fontSize:'12px', marginTop:'4px' }}>
                      {summary.qualification || 'Qualification not set'}
                      {' · '}
                      {summary.experienceYears ? `${summary.experienceYears} yr experience` : 'Fresher'}
                      {summary.city ? ` · ${summary.city}` : ''}
                    </div>
                    {summary.skills?.length > 0 && (
                      <div style={{ display:'flex', gap:'5px', flexWrap:'wrap', marginTop:'6px' }}>
                        {summary.skills.slice(0, 6).map((s) => (
                          <span key={s} style={{ background:'#f0f0ff', color:'#4f46e5', padding:'2px 8px', borderRadius:'8px', fontSize:'11px', fontWeight:'600' }}>{s}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* AI Match Score */}
                  <div style={{ minWidth:'118px', textAlign:'center' }}>
                    <div style={{ fontSize:'11px', color:'#999', fontWeight:'700', textTransform:'uppercase', marginBottom:'4px' }}>AI Match</div>
                    <div style={{ ...sc, padding:'4px 12px', borderRadius:'12px', fontSize:'15px', fontWeight:'800', display:'inline-block' }}>
                      {c.ai.matchScore}%
                    </div>
                    <div style={{ height:'4px', background:'#eee', borderRadius:'4px', marginTop:'6px', overflow:'hidden' }}>
                      <div style={{ width:`${c.ai.matchScore}%`, height:'100%', background: sc.bar }} />
                    </div>
                    <div style={{ fontSize:'10px', color:'#999', marginTop:'4px', fontWeight:'600' }}>{c.ai.recommendation}</div>
                  </div>

                  <div style={{ textAlign:'center', minWidth:'86px' }}>
                    <div style={{ fontSize:'11px', color:'#999', marginBottom:'2px' }}>Applied</div>
                    <div style={{ fontSize:'12px', fontWeight:'600', color:'#333' }}>{formatDate(c.appliedDate)}</div>
                  </div>

                  <span style={{ ...ss, padding:'5px 14px', borderRadius:'12px', fontSize:'12px', fontWeight:'700', whiteSpace:'nowrap' }}>{ss.label}</span>

                  <div style={{ display:'flex', gap:'6px', flexWrap:'wrap' }}>
                    {status === 'applied' && (
                      <button onClick={() => setConfirmData({ candidate: c, newStatus: 'shortlisted' })} disabled={isBusy} style={{ background:'#fff3e0', color:'#e65100', border:'1px solid #ffcc02', padding:'6px 12px', borderRadius:'6px', cursor:isBusy?'not-allowed':'pointer', fontSize:'12px', fontWeight:'700' }}>
                        {isBusy ? '...' : 'Shortlist'}
                      </button>
                    )}
                    {status === 'shortlisted' && (
                      <button onClick={() => setConfirmData({ candidate: c, newStatus: 'selected' })} disabled={isBusy} style={{ background:'#e8f5e9', color:'#1b5e20', border:'1px solid #a5d6a7', padding:'6px 12px', borderRadius:'6px', cursor:isBusy?'not-allowed':'pointer', fontSize:'12px', fontWeight:'700' }}>
                        {isBusy ? '...' : 'Select'}
                      </button>
                    )}
                    {status !== 'rejected' && status !== 'selected' && (
                      <button onClick={() => setConfirmData({ candidate: c, newStatus: 'rejected' })} disabled={isBusy} style={{ background:'#ffebee', color:'#c62828', border:'1px solid #ef9a9a', padding:'6px 12px', borderRadius:'6px', cursor:isBusy?'not-allowed':'pointer', fontSize:'12px', fontWeight:'600' }}>
                        {isBusy ? '...' : 'Reject'}
                      </button>
                    )}
                    {c.resumeUrl && (
                      <a href={getResumeUrl(c.resumeUrl)} target="_blank" rel="noopener noreferrer" style={{ background:'#28a745', color:'white', padding:'6px 12px', borderRadius:'6px', fontSize:'12px', fontWeight:'600', textDecoration:'none' }}>Resume</a>
                    )}
                    <button onClick={() => setExpandedId(isExpanded ? null : c.applicationId)} style={{ background:'#f0f0ff', color:'#667eea', border:'none', padding:'6px 12px', borderRadius:'6px', cursor:'pointer', fontSize:'12px', fontWeight:'600' }}>
                      {isExpanded ? 'Hide AI' : 'AI Details'}
                    </button>
                  </div>
                </div>

                {/* AI explanation */}
                {isExpanded && (
                  <div style={{ borderTop:'1px solid #e8eaf0', padding:'16px 20px', background:'#faf9ff' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'10px' }}>
                      <span style={{ fontSize:'16px' }}>🤖</span>
                      <span style={{ fontWeight:'800', fontSize:'13px', color:'#4f46e5', textTransform:'uppercase', letterSpacing:'0.5px' }}>
                        AI Analysis — {c.ai.recommendation}
                      </span>
                    </div>
                    <p style={{ color:'#444', fontSize:'13.5px', lineHeight:'1.65', margin:'0 0 12px' }}>{c.ai.explanation}</p>

                    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:'12px', marginBottom:'12px' }}>
                      <div>
                        <div style={{ fontSize:'11px', color:'#1b5e20', fontWeight:'700', textTransform:'uppercase', marginBottom:'6px' }}>✓ Matching skills</div>
                        <div style={{ display:'flex', gap:'5px', flexWrap:'wrap' }}>
                          {c.ai.matchedSkills.length
                            ? c.ai.matchedSkills.map((s) => <span key={s} style={{ background:'#e8f5e9', color:'#1b5e20', padding:'3px 9px', borderRadius:'8px', fontSize:'11.5px', fontWeight:'600' }}>{s}</span>)
                            : <span style={{ color:'#999', fontSize:'12px' }}>None detected</span>}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize:'11px', color:'#e65100', fontWeight:'700', textTransform:'uppercase', marginBottom:'6px' }}>Recommended skills</div>
                        <div style={{ display:'flex', gap:'5px', flexWrap:'wrap' }}>
                          {c.ai.recommendedSkills.length
                            ? c.ai.recommendedSkills.map((s) => <span key={s} style={{ background:'#fff3e0', color:'#e65100', padding:'3px 9px', borderRadius:'8px', fontSize:'11.5px', fontWeight:'600' }}>{s}</span>)
                            : <span style={{ color:'#999', fontSize:'12px' }}>All required skills covered</span>}
                        </div>
                      </div>
                    </div>

                    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))', gap:'12px', paddingTop:'12px', borderTop:'1px dashed #e1e4e8' }}>
                      {[
                        { label:'Qualification', value: summary.qualification || '—' },
                        { label:'Experience',    value: summary.experienceYears ? `${summary.experienceYears} year(s)` : 'Fresher' },
                        { label:'Projects',      value: summary.projects?.length ? summary.projects.join(', ') : '—' },
                        { label:'Certifications',value: summary.certifications?.length ? summary.certifications.join(', ') : '—' },
                        { label:'Applied Date',  value: formatDate(c.appliedDate) },
                        { label:'Application ID',value: c.applicationId, mono: true },
                      ].map((f) => (
                        <div key={f.label}>
                          <div style={{ fontSize:'11px', color:'#999', fontWeight:'700', textTransform:'uppercase', marginBottom:'4px' }}>{f.label}</div>
                          <div style={{ fontWeight:'600', fontSize:'12.5px', color: f.mono ? '#667eea' : '#1a1a2e', fontFamily: f.mono ? 'monospace' : 'inherit', wordBreak:'break-all' }}>{f.value}</div>
                        </div>
                      ))}
                    </div>

                    {!summary.profileComplete && (
                      <div style={{ marginTop:'12px', background:'#fff3e0', padding:'10px 14px', borderRadius:'8px', fontSize:'12.5px', color:'#e65100' }}>
                        This candidate has not completed their profile, so the score is based on limited data.
                      </div>
                    )}
                    <div style={{ marginTop:'12px', background:'#f0f0ff', padding:'10px 14px', borderRadius:'8px', fontSize:'12.5px', color:'#4f46e5', fontWeight:'600' }}>
                      {c.ai.advice} The AI only recommends — you make the final decision.
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CandidateList;
