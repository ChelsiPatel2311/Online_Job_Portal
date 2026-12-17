import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';

// ── Helpers ───────────────────────────────────────────────────────────────────
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A';

const fmtSalary = (r) =>
  r?.min ? `₹${r.min}–${r.max} LPA` : 'Not disclosed';

const daysLeft = (deadline) => {
  const diff = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
  return diff;
};

// ── Match score config ────────────────────────────────────────────────────────
const scoreCfg = (pct) => {
  if (pct >= 80) return { color: '#1b5e20', bg: '#e8f5e9', border: '#a5d6a7', ring: '#2e7d32', label: 'Excellent' };
  if (pct >= 60) return { color: '#e65100', bg: '#fff3e0', border: '#ffcc02', ring: '#ef6c00', label: 'Good'      };
  if (pct >= 40) return { color: '#1565c0', bg: '#e3f2fd', border: '#90caf9', ring: '#1976d2', label: 'Fair'      };
  return              { color: '#757575', bg: '#f5f5f5', border: '#e0e0e0', ring: '#9e9e9e', label: 'Low'       };
};

// ── Circular score ring ───────────────────────────────────────────────────────
const ScoreRing = ({ pct }) => {
  const cfg = scoreCfg(pct);
  const r   = 28;
  const c   = 2 * Math.PI * r;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
      <svg width="72" height="72" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="36" cy="36" r={r} fill="none" stroke="#f0f0f0" strokeWidth="6" />
        <circle cx="36" cy="36" r={r} fill="none"
          stroke={cfg.ring} strokeWidth="6"
          strokeDasharray={`${(pct / 100) * c} ${c}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s ease' }}
        />
        <text x="36" y="36" textAnchor="middle" dominantBaseline="central"
          style={{ fill: cfg.color, fontSize: '13px', fontWeight: '900',
            transform: 'rotate(90deg)', transformOrigin: '36px 36px' }}>
          {pct}%
        </text>
      </svg>
      <span style={{ fontSize: '10px', fontWeight: '800', color: cfg.color,
        background: cfg.bg, border: `1px solid ${cfg.border}`,
        padding: '2px 7px', borderRadius: '8px', whiteSpace: 'nowrap' }}>
        {cfg.label}
      </span>
    </div>
  );
};

// ── Mini progress bar ─────────────────────────────────────────────────────────
const Bar = ({ score, max, color }) => {
  const pct = max > 0 ? Math.round((score / max) * 100) : 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div style={{ flex: 1, background: '#f0f0f0', borderRadius: '6px', height: '7px' }}>
        <div style={{
          width: `${pct}%`, height: '100%', borderRadius: '6px',
          background: color, transition: 'width 0.7s ease',
        }} />
      </div>
      <span style={{ fontSize: '11px', fontWeight: '800', color, minWidth: '32px', textAlign: 'right' }}>
        {score}/{max}
      </span>
    </div>
  );
};

// ── Toast ─────────────────────────────────────────────────────────────────────
const Toast = ({ msg, type }) => (
  <div style={{
    position: 'fixed', top: '20px', right: '20px', zIndex: 9999,
    background: type === 'error' ? '#dc3545' : '#28a745',
    color: 'white', borderRadius: '12px', padding: '14px 20px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.18)', fontSize: '14px', fontWeight: '600',
    display: 'flex', alignItems: 'center', gap: '8px',
  }}>
    {type === 'error' ? '❌' : '✅'} {msg}
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════

const JobRecommendations = ({ compact = false, onViewAll }) => {
  const navigate = useNavigate();

  const [recs,       setRecs]       = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [profileOk,  setProfileOk]  = useState(true);
  const [message,    setMessage]    = useState('');
  const [hasSkills,  setHasSkills]  = useState(true);
  const [totalJobs,  setTotalJobs]  = useState(0);

  const [filterPct,  setFilterPct]  = useState(0);
  const [expanded,   setExpanded]   = useState(null);

  // Apply state
  const [applying,   setApplying]   = useState(null);   // jobId being applied
  const [toast,      setToast]      = useState(null);
  const [resumes,    setResumes]    = useState([]);
  const [applyModal, setApplyModal] = useState(null);   // job obj
  const [selResume,  setSelResume]  = useState('');
  const [profileResume, setProfileResume] = useState('');

  useEffect(() => { fetchRecs(); fetchResumes(); }, []);

  // ── Fetch recommendations ─────────────────────────────────────────────────
  const fetchRecs = async () => {
    try {
      setLoading(true); setError('');
      const res  = await axiosInstance.get('/jobs-match/recommendations?limit=20');
      const data = res.data?.data || {};
      setRecs(data.recommendations || []);
      setProfileOk(data.profileComplete !== false);
      setHasSkills(data.hasSkills !== false);
      setTotalJobs(data.totalScored || 0);
      if (data.message) setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load recommendations.');
    } finally { setLoading(false); }
  };

  // ── Fetch uploaded resumes + profile resume ───────────────────────────────
  const fetchResumes = async () => {
    try {
      const [rRes, pRes] = await Promise.all([
        axiosInstance.get('/resumes'),
        axiosInstance.get('/profile/me').catch(() => ({ data: { data: null } })),
      ]);
      setResumes(rRes.data.data || []);
      const p = pRes.data?.data?.profile;
      if (p?.resumeUrl) setProfileResume(p.resumeUrl);
    } catch { /* silent */ }
  };

  // ── Show toast ────────────────────────────────────────────────────────────
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Open apply modal ──────────────────────────────────────────────────────
  const openApply = (job) => {
    // Pre-select resume
    const defaultResume =
      resumes[0]?._id
        ? `resume:${resumes[0]._id}:${resumes[0].title}`
        : profileResume
          ? `profile:${profileResume}`
          : '';
    setSelResume(defaultResume);
    setApplyModal(job);
  };

  // ── Submit application ────────────────────────────────────────────────────
  const submitApply = async () => {
    if (!selResume) { showToast('Please select a resume to apply.', 'error'); return; }
    try {
      setApplying(applyModal._id);

      // Resolve resumeUrl from selection
      let resumeUrl = '';
      if (selResume.startsWith('resume:')) {
        const parts = selResume.split(':');
        // fetch the resume doc to get its url if needed — but we stored title, use profile
        resumeUrl = profileResume || `/uploads/resumes/resume-${parts[1]}`;
      } else if (selResume.startsWith('profile:')) {
        resumeUrl = selResume.replace('profile:', '');
      }

      await axiosInstance.post('/applications', {
        jobId:     applyModal._id,
        resumeUrl,
      });

      // Mark as applied locally
      setRecs(prev =>
        prev.map(r => r._id === applyModal._id ? { ...r, alreadyApplied: true } : r)
      );
      setApplyModal(null);
      showToast(`Applied to ${applyModal.title} at ${applyModal.companyName}!`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Application failed. Please try again.', 'error');
    } finally {
      setApplying(null);
    }
  };

  // ── Filter ────────────────────────────────────────────────────────────────
  const displayed = recs.filter(r => r.matchPercentage >= filterPct);

  // ── Loading ───────────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: '#999' }}>
      <div style={{ fontSize: '40px', marginBottom: '14px' }}>🤖</div>
      <p style={{ fontSize: '15px', fontWeight: '700', color: '#555', marginBottom: '6px' }}>
        Analysing your profile…
      </p>
      <p style={{ fontSize: '13px' }}>Scoring jobs against your skills, education &amp; experience</p>
    </div>
  );

  // ── No profile ────────────────────────────────────────────────────────────
  if (!profileOk) return (
    <div style={{ textAlign: 'center', padding: '60px 20px', background: '#f8f9ff', borderRadius: '16px', border: '2px dashed #c5cae9' }}>
      <div style={{ fontSize: '52px', marginBottom: '16px' }}>📝</div>
      <h3 style={{ fontWeight: '800', fontSize: '20px', color: '#1a1a2e', marginBottom: '10px' }}>
        Complete Your Profile First
      </h3>
      <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.7', maxWidth: '400px', margin: '0 auto 24px' }}>
        {message || 'Add your skills, education and experience to unlock personalised AI job recommendations.'}
      </p>
      <button onClick={() => navigate('/create-profile')}
        style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white', border: 'none',
          padding: '12px 28px', borderRadius: '10px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' }}>
        Complete Profile →
      </button>
    </div>
  );

  // ── Error ─────────────────────────────────────────────────────────────────
  if (error) return (
    <div style={{ background: '#ffebee', color: '#c62828', padding: '16px 20px', borderRadius: '10px',
      fontSize: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span>{error}</span>
      <button onClick={fetchRecs} style={{ background: 'none', border: '1px solid #c62828', color: '#c62828',
        padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '700' }}>
        Retry
      </button>
    </div>
  );

  // ── No jobs ───────────────────────────────────────────────────────────────
  if (recs.length === 0) return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: '#aaa' }}>
      <div style={{ fontSize: '48px', marginBottom: '14px' }}>🔍</div>
      <p style={{ fontWeight: '700', fontSize: '16px', marginBottom: '6px', color: '#555' }}>
        No job matches found
      </p>
      <p style={{ fontSize: '13px', marginBottom: '20px' }}>
        {!hasSkills
          ? 'Add technical skills to your profile for better matches.'
          : 'No active jobs right now. Check back later.'}
      </p>
      <button onClick={() => navigate('/create-profile')}
        style={{ background: 'none', border: '2px solid #667eea', color: '#667eea',
          padding: '9px 22px', borderRadius: '10px', cursor: 'pointer', fontWeight: '700', fontSize: '13px' }}>
        {!hasSkills ? 'Add Skills' : 'Update Profile'}
      </button>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div>
      {toast && <Toast msg={toast.msg} type={toast.type} />}

      {/* ── Apply modal ── */}
      {applyModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
          zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
        }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '480px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' }}>
              Apply to {applyModal.title}
            </h2>
            <p style={{ color: '#667eea', fontWeight: '600', fontSize: '14px', marginBottom: '20px' }}>
              🏢 {applyModal.companyName} · 📍 {applyModal.location}
            </p>

            {/* Resume selector */}
            <label style={{ display: 'block', fontWeight: '700', fontSize: '13px', color: '#333', marginBottom: '8px' }}>
              Select Resume *
            </label>
            {(resumes.length === 0 && !profileResume) ? (
              <div style={{ background: '#fff3e0', border: '1px solid #ffcc02', borderRadius: '8px',
                padding: '12px 14px', fontSize: '13px', color: '#e65100', marginBottom: '16px' }}>
                No resume found. Please upload a resume from your profile first.
              </div>
            ) : (
              <select value={selResume} onChange={e => setSelResume(e.target.value)}
                style={{ width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px',
                  padding: '10px 12px', fontSize: '14px', marginBottom: '20px', outline: 'none', background: 'white' }}>
                <option value="">— Select a resume —</option>
                {resumes.map(r => (
                  <option key={r._id} value={`resume:${r._id}:${r.title}`}>
                    📄 {r.title} (Resume Builder)
                  </option>
                ))}
                {profileResume && (
                  <option value={`profile:${profileResume}`}>📎 Uploaded Resume (Profile)</option>
                )}
              </select>
            )}

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={submitApply}
                disabled={!!applying || !selResume}
                style={{
                  flex: 1,
                  background: applying || !selResume
                    ? '#ccc'
                    : 'linear-gradient(135deg,#667eea,#764ba2)',
                  color: 'white', border: 'none', padding: '12px',
                  borderRadius: '10px', cursor: applying || !selResume ? 'not-allowed' : 'pointer',
                  fontWeight: '800', fontSize: '14px',
                }}>
                {applying ? 'Submitting…' : 'Submit Application'}
              </button>
              <button onClick={() => setApplyModal(null)}
                style={{ padding: '12px 20px', borderRadius: '10px', border: '2px solid #e1e4e8',
                  background: 'white', cursor: 'pointer', fontWeight: '700', fontSize: '14px', color: '#555' }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Header (full mode only) ── */}
      {!compact && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
          marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ fontWeight: '800', fontSize: '20px', color: '#1a1a2e', margin: '0 0 4px' }}>
              🤖 AI Job Recommendations
            </h2>
            <p style={{ color: '#666', fontSize: '13px', margin: 0 }}>
              {recs.length} jobs matched from {totalJobs} active listings · scored by skills, education &amp; experience
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Filter buttons */}
            {[0, 40, 60, 80].map(pct => (
              <button key={pct} onClick={() => setFilterPct(pct)}
                style={{ padding: '6px 14px', borderRadius: '14px', border: 'none', cursor: 'pointer',
                  fontSize: '12px', fontWeight: '700',
                  background: filterPct === pct ? '#667eea' : '#f0f0ff',
                  color:      filterPct === pct ? 'white'   : '#667eea' }}>
                {pct === 0 ? 'All' : `${pct}%+`}
              </button>
            ))}
            <button onClick={fetchRecs}
              style={{ background: 'none', border: '1px solid #e1e4e8', color: '#667eea',
                padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
              ↻ Refresh
            </button>
          </div>
        </div>
      )}

      {/* ── Top match banner (full mode) ── */}
      {!compact && recs.length > 0 && recs[0].matchPercentage >= 60 && (
        <div style={{ background: 'linear-gradient(135deg,#667eea18,#764ba218)',
          border: '1px solid #c5cae9', borderRadius: '14px', padding: '14px 20px',
          marginBottom: '18px', display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span style={{ fontSize: '32px', flexShrink: 0 }}>🎯</span>
          <div>
            <div style={{ fontWeight: '800', fontSize: '15px', color: '#1a1a2e', marginBottom: '3px' }}>
              Top Match: {recs[0].title} at {recs[0].companyName}
            </div>
            <div style={{ fontSize: '13px', color: '#555' }}>
              <strong style={{ color: '#667eea' }}>{recs[0].matchPercentage}% match</strong>
              {recs[0].matchedSkills?.length > 0 && ` · ${recs[0].matchedSkills.length} skills matched`}
              {` · ${recs[0].location}`}
            </div>
          </div>
        </div>
      )}

      {/* ── No results after filter ── */}
      {displayed.length === 0 && filterPct > 0 && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#aaa' }}>
          <p>No jobs with {filterPct}%+ match.</p>
          <button onClick={() => setFilterPct(0)}
            style={{ background: 'none', border: '1px solid #667eea', color: '#667eea',
              padding: '7px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>
            Show All
          </button>
        </div>
      )}

      {/* ── Job cards ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {(compact ? displayed.slice(0, 4) : displayed).map(job => {
          const cfg      = scoreCfg(job.matchPercentage);
          const isOpen   = expanded === job._id;
          const days     = daysLeft(job.applicationDeadline);
          const expired  = days < 0;
          const urgent   = !expired && days <= 3;

          return (
            <div key={job._id} style={{
              background: 'white', borderRadius: '14px',
              boxShadow: '0 3px 14px rgba(0,0,0,0.07)',
              border: `1px solid ${cfg.border}`,
              borderLeft: `5px solid ${cfg.color}`,
              overflow: 'hidden',
              opacity: expired ? 0.75 : 1,
            }}>
              {/* ── Main row ── */}
              <div style={{ padding: '18px 20px', display: 'flex', gap: '16px',
                alignItems: 'flex-start', flexWrap: 'wrap' }}>

                <ScoreRing pct={job.matchPercentage} />

                {/* Job info */}
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center', marginBottom: '5px' }}>
                    <h3 style={{ fontWeight: '800', fontSize: '16px', color: '#1a1a2e', margin: 0 }}>
                      {job.title}
                    </h3>
                    {job.alreadyApplied && (
                      <span style={{ background: '#e8f5e9', color: '#1b5e20', padding: '2px 8px',
                        borderRadius: '8px', fontSize: '11px', fontWeight: '700' }}>✓ Applied</span>
                    )}
                    {expired && (
                      <span style={{ background: '#ffebee', color: '#c62828', padding: '2px 8px',
                        borderRadius: '8px', fontSize: '11px', fontWeight: '700' }}>Expired</span>
                    )}
                    {urgent && !expired && (
                      <span style={{ background: '#fff3e0', color: '#e65100', padding: '2px 8px',
                        borderRadius: '8px', fontSize: '11px', fontWeight: '700' }}>
                        ⏰ {days}d left
                      </span>
                    )}
                  </div>

                  <div style={{ color: '#444', fontSize: '13px', marginBottom: '8px', fontWeight: '600' }}>
                    🏢 {job.companyName}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', fontSize: '12px', color: '#666', marginBottom: '10px' }}>
                    <span>📍 {job.location}</span>
                    <span style={{ textTransform: 'capitalize' }}>💼 {job.employmentType}</span>
                    <span>💰 {fmtSalary(job.salaryRange)}</span>
                    {!expired && (
                      <span style={{ color: urgent ? '#e65100' : '#888' }}>
                        📅 {expired ? 'Closed' : `Deadline: ${fmtDate(job.applicationDeadline)}`}
                      </span>
                    )}
                    {job.numberOfVacancies > 0 && (
                      <span>🪑 {job.numberOfVacancies} vacancies</span>
                    )}
                  </div>

                  {/* Matched skills */}
                  {job.matchedSkills?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '11px', color: '#28a745', fontWeight: '800', marginRight: '2px' }}>
                        ✓ Matched:
                      </span>
                      {job.matchedSkills.slice(0, 6).map((s, i) => (
                        <span key={i} style={{ background: '#e8f5e9', color: '#1b5e20',
                          padding: '2px 8px', borderRadius: '8px', fontSize: '11px', fontWeight: '600' }}>{s}</span>
                      ))}
                      {job.matchedSkills.length > 6 && (
                        <span style={{ fontSize: '11px', color: '#888' }}>+{job.matchedSkills.length - 6}</span>
                      )}
                    </div>
                  )}

                  {/* Skills to learn (full mode only) */}
                  {!compact && (() => {
                    const allJobSkills = (job.requiredSkills || []).join(',').split(/[,;]/).map(s => s.trim()).filter(Boolean);
                    const unmatched = allJobSkills.filter(
                      js => !(job.matchedSkills || []).some(ms => ms.toLowerCase().includes(js.toLowerCase()) || js.toLowerCase().includes(ms.toLowerCase()))
                    );
                    return unmatched.length > 0 ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                        <span style={{ fontSize: '11px', color: '#e65100', fontWeight: '800', marginRight: '2px' }}>
                          ⚡ Learn:
                        </span>
                        {unmatched.slice(0, 4).map((s, i) => (
                          <span key={i} style={{ background: '#fff3e0', color: '#e65100',
                            padding: '2px 8px', borderRadius: '8px', fontSize: '11px', fontWeight: '600' }}>{s}</span>
                        ))}
                      </div>
                    ) : null;
                  })()}
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
                  {!expired && !job.alreadyApplied && (
                    <button
                      onClick={() => openApply(job)}
                      disabled={!!applying}
                      style={{
                        background: 'linear-gradient(135deg,#667eea,#764ba2)',
                        color: 'white', border: 'none', padding: '9px 18px',
                        borderRadius: '9px', cursor: 'pointer', fontWeight: '700', fontSize: '13px',
                        whiteSpace: 'nowrap',
                      }}>
                      Apply Now →
                    </button>
                  )}
                  {job.alreadyApplied && (
                    <span style={{ background: '#e8f5e9', color: '#1b5e20', padding: '9px 14px',
                      borderRadius: '9px', fontSize: '12px', fontWeight: '700', textAlign: 'center' }}>
                      ✓ Applied
                    </span>
                  )}
                  {!compact && (
                    <button onClick={() => setExpanded(isOpen ? null : job._id)}
                      style={{ background: '#f0f0ff', color: '#667eea', border: 'none',
                        padding: '7px 14px', borderRadius: '9px', cursor: 'pointer',
                        fontWeight: '600', fontSize: '12px' }}>
                      {isOpen ? '▲ Less' : '▼ Details'}
                    </button>
                  )}
                </div>
              </div>

              {/* ── Expanded breakdown (full mode) ── */}
              {isOpen && !compact && (
                <div style={{ borderTop: '1px solid #e8eaf0', padding: '18px 20px', background: '#f8f9ff' }}>
                  <p style={{ fontSize: '12px', fontWeight: '800', color: '#1a1a2e', marginBottom: '12px',
                    textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                    📊 Match Breakdown
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: '12px', marginBottom: '18px' }}>
                    {[
                      { label: 'Skills Match',    score: job.breakdown?.skillMatch?.score,          max: 40, color: '#667eea' },
                      { label: 'Qualification',   score: job.breakdown?.qualificationMatch?.score,  max: 25, color: '#764ba2' },
                      { label: 'Experience',      score: job.breakdown?.experienceMatch?.score,     max: 20, color: '#28a745' },
                      { label: 'Location',        score: job.breakdown?.locationMatch?.score,       max: 10, color: '#17a2b8' },
                      { label: 'Employment Type', score: job.breakdown?.employmentType?.score,      max: 5,  color: '#ffc107' },
                    ].map(b => (
                      <div key={b.label} style={{ background: 'white', borderRadius: '10px',
                        padding: '12px 14px', border: '1px solid #e8eaf0' }}>
                        <div style={{ fontSize: '12px', fontWeight: '700', color: '#444', marginBottom: '7px' }}>
                          {b.label}
                        </div>
                        <Bar score={b.score || 0} max={b.max} color={b.color} />
                        {/* Extra context */}
                        {b.label === 'Skills Match' && job.breakdown?.skillMatch?.total > 0 && (
                          <div style={{ fontSize: '11px', color: '#888', marginTop: '4px' }}>
                            {job.breakdown.skillMatch.matched}/{job.breakdown.skillMatch.total} required skills
                          </div>
                        )}
                        {b.label === 'Experience' && (
                          <div style={{ fontSize: '11px', color: '#888', marginTop: '4px' }}>
                            Required: {job.breakdown?.experienceMatch?.reqYears ?? '?'} yr ·
                            You: {Math.round((job.breakdown?.experienceMatch?.userYears || 0) * 10) / 10} yr
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Description */}
                  {job.description && (
                    <div>
                      <p style={{ fontSize: '12px', fontWeight: '800', color: '#1a1a2e',
                        marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        Job Description
                      </p>
                      <p style={{ color: '#555', fontSize: '13px', lineHeight: '1.75', margin: 0,
                        background: 'white', padding: '14px', borderRadius: '10px', border: '1px solid #e8eaf0' }}>
                        {job.description.length > 500
                          ? job.description.substring(0, 500) + '…'
                          : job.description}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Compact "View All" button ── */}
      {compact && recs.length > 4 && (
        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <button
            onClick={onViewAll}
            style={{ background: 'none', border: '2px solid #667eea', color: '#667eea',
              padding: '9px 22px', borderRadius: '10px', cursor: 'pointer',
              fontWeight: '700', fontSize: '13px' }}>
            View All {recs.length} Recommendations →
          </button>
        </div>
      )}
    </div>
  );
};

export default JobRecommendations;
