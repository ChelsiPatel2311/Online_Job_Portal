import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';

/* ── Constants ────────────────────────────────────────────────────────────── */
const DIFF_CFG = {
  beginner:     { label: 'Beginner',     color: '#28a745', bg: '#e8f5e9' },
  intermediate: { label: 'Intermediate', color: '#ffc107', bg: '#fff8e1' },
  advanced:     { label: 'Advanced',     color: '#ff6b6b', bg: '#ffebee' },
};

const CATEGORY_COLORS = {
  'Web Development':  '#667eea', 'Backend':         '#764ba2',
  'DSA':              '#ff6b6b', 'Interview':        '#28a745',
  'Database':         '#ffc107', 'DevOps':           '#17a2b8',
  'Mobile':           '#e91e63', 'Machine Learning': '#9c27b0',
  'Design':           '#ff5722', 'Other':            '#607d8b',
};

/* ── Quiz Card ────────────────────────────────────────────────────────────── */
const QuizCard = ({ quiz, attempt, onStart }) => {
  const diff       = DIFF_CFG[quiz.difficulty] || DIFF_CFG.beginner;
  const catColor   = CATEGORY_COLORS[quiz.category] || '#667eea';
  const hasTried   = !!attempt;
  const passed     = attempt?.passed;

  return (
    <div style={{
      background: 'white', borderRadius: '14px', overflow: 'hidden',
      border: `1px solid ${hasTried ? (passed ? '#a5d6a7' : '#ef9a9a') : '#e8eaf0'}`,
      borderLeft: `4px solid ${hasTried ? (passed ? '#28a745' : '#dc3545') : catColor}`,
      boxShadow: '0 3px 12px rgba(0,0,0,0.06)', transition: 'transform 0.2s, box-shadow 0.2s',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 28px rgba(0,0,0,0.1)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)';    e.currentTarget.style.boxShadow = '0 3px 12px rgba(0,0,0,0.06)'; }}
    >
      {/* Previous attempt banner */}
      {hasTried && (
        <div style={{
          background: passed
            ? 'linear-gradient(135deg,#28a745,#1b5e20)'
            : 'linear-gradient(135deg,#ff6b6b,#c62828)',
          padding: '7px 16px', display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <span style={{ fontSize: '14px' }}>{passed ? '✅' : '❌'}</span>
          <span style={{ color: 'white', fontWeight: '700', fontSize: '12px' }}>
            Last attempt: {attempt.percentage}% — {passed ? 'PASSED' : 'FAILED'}
          </span>
        </div>
      )}

      <div style={{ padding: '18px' }}>
        {/* Top row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '12px' }}>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#1a1a2e', margin: '0 0 4px', lineHeight: '1.3' }}>
              {quiz.title}
            </h3>
            {quiz.materialId && (
              <p style={{ margin: 0, fontSize: '12px', color: '#667eea', fontWeight: '600' }}>
                📚 {quiz.materialId.title || quiz.materialId}
              </p>
            )}
          </div>
          <span style={{ ...diff, padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: '700', whiteSpace: 'nowrap', flexShrink: 0 }}>
            {diff.label}
          </span>
        </div>

        {/* Description */}
        {quiz.description && (
          <p style={{ color: '#666', fontSize: '13px', lineHeight: '1.5', margin: '0 0 12px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {quiz.description}
          </p>
        )}

        {/* Meta chips */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
          <span style={{ background: `${catColor}15`, color: catColor, border: `1px solid ${catColor}30`, padding: '3px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '700' }}>
            {quiz.category}
          </span>
          <span style={{ background: '#f0f0ff', color: '#667eea', padding: '3px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '600' }}>
            ❓ {quiz.questions?.length || 0} questions
          </span>
          <span style={{ background: '#f0f0ff', color: '#667eea', padding: '3px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '600' }}>
            ⏱ {quiz.timeLimit > 0 ? `${quiz.timeLimit} min` : 'No limit'}
          </span>
          <span style={{ background: '#e8f5e9', color: '#28a745', padding: '3px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '600' }}>
            🏅 Pass: 60%
          </span>
        </div>

        {/* Action button */}
        <button
          onClick={() => onStart(quiz._id)}
          style={{
            width: '100%', padding: '11px',
            background: hasTried
              ? (passed
                ? 'linear-gradient(135deg,#f0f0ff,#e8eaff)'
                : 'linear-gradient(135deg,#ff6b6b,#c62828)')
              : 'linear-gradient(135deg,#667eea,#764ba2)',
            color: hasTried && passed ? '#667eea' : 'white',
            border: hasTried && passed ? '2px solid #c5cae9' : 'none',
            borderRadius: '10px', cursor: 'pointer', fontWeight: '800', fontSize: '14px',
            transition: 'opacity 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          {hasTried
            ? (passed ? '↩ Retake Quiz' : '🔄 Try Again')
            : '🚀 Start Quiz'}
        </button>
      </div>
    </div>
  );
};

/* ── Main QuizBrowser ─────────────────────────────────────────────────────── */
const QuizBrowser = () => {
  const navigate = useNavigate();

  const [quizzes,   setQuizzes]   = useState([]);
  const [attempts,  setAttempts]  = useState([]);  // user's attempt history
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');
  const [selCat,    setSelCat]    = useState('');
  const [selDiff,   setSelDiff]   = useState('');
  const [filter,    setFilter]    = useState('all'); // all | attempted | not-attempted | passed | failed

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [qRes, aRes] = await Promise.all([
        axiosInstance.get('/quizzes'),
        axiosInstance.get('/quizzes/my/attempts'),
      ]);
      setQuizzes(qRes.data?.data || []);
      setAttempts(aRes.data?.data || []);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  // Build map: quizId → best attempt (highest percentage).
  // Memoised on `attempts` — a fresh object every render used to give
  // `applyFilters` a new identity each time, which made the filter effect
  // re-run forever ("Maximum update depth exceeded").
  const bestAttemptMap = useMemo(() => attempts.reduce((acc, a) => {
    const qId = a.quizId?._id || a.quizId;
    if (!qId) return acc;
    if (!acc[qId] || a.percentage > acc[qId].percentage) acc[qId] = a;
    return acc;
  }, {}), [attempts]);

  // Derived, not stored: computing this in state + effect looped the renderer.
  const filtered = useMemo(() => {
    let r = [...quizzes];
    if (selCat)  r = r.filter(q => q.category === selCat);
    if (selDiff) r = r.filter(q => q.difficulty === selDiff);
    if (search) {
      const s = search.toLowerCase();
      r = r.filter(q =>
        q.title.toLowerCase().includes(s) ||
        (q.category || '').toLowerCase().includes(s) ||
        (q.description || '').toLowerCase().includes(s)
      );
    }
    if (filter === 'attempted')     r = r.filter(q => !!bestAttemptMap[q._id]);
    if (filter === 'not-attempted') r = r.filter(q => !bestAttemptMap[q._id]);
    if (filter === 'passed')        r = r.filter(q => bestAttemptMap[q._id]?.passed);
    if (filter === 'failed')        r = r.filter(q => bestAttemptMap[q._id] && !bestAttemptMap[q._id].passed);
    return r;
  }, [quizzes, selCat, selDiff, search, filter, bestAttemptMap]);

  const handleStart = (quizId) => navigate(`/quiz/${quizId}`);

  const categories   = [...new Set(quizzes.map(q => q.category))].sort();
  const totalPassed  = Object.values(bestAttemptMap).filter(a => a.passed).length;
  const totalTried   = Object.keys(bestAttemptMap).length;
  const avgScore     = attempts.length > 0
    ? Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length)
    : 0;

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '60px', color: '#999' }}>
      <div style={{ fontSize: '36px', marginBottom: '12px' }}>⏳</div>
      <p>Loading quizzes…</p>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', margin: '0 0 4px' }}>
            📝 Available Quizzes
          </h1>
          <p style={{ color: '#666', fontSize: '13px', margin: 0 }}>
            Test your knowledge and track your progress
          </p>
        </div>
        <button
          onClick={() => navigate('/learning-materials')}
          style={{ background: 'none', border: '2px solid #667eea', color: '#667eea', padding: '8px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '13px' }}
        >
          📚 Browse Materials
        </button>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'Total Quizzes',   value: quizzes.length,                color: '#667eea' },
          { label: 'Attempted',       value: totalTried,                     color: '#764ba2' },
          { label: 'Passed',          value: totalPassed,                    color: '#28a745' },
          { label: 'Avg Score',       value: attempts.length ? `${avgScore}%` : '—', color: '#ffc107' },
          { label: 'Not Started',     value: quizzes.length - totalTried,    color: '#ff6b6b' },
        ].map((s, i) => (
          <div key={i} style={{ background: `${s.color}12`, border: `1px solid ${s.color}30`, borderRadius: '10px', padding: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '22px', fontWeight: '800', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '11px', color: '#666', fontWeight: '600', marginTop: '2px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      {quizzes.length > 0 && (
        <div style={{ background: 'white', borderRadius: '12px', padding: '14px 18px', marginBottom: '18px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#666', marginBottom: '6px' }}>
            <span>Quiz completion: <strong style={{ color: '#667eea' }}>{Math.round((totalTried / quizzes.length) * 100)}%</strong></span>
            <span>{totalTried} of {quizzes.length} attempted</span>
          </div>
          <div style={{ background: '#f0f0f0', borderRadius: '8px', height: '8px' }}>
            <div style={{ width: `${Math.round((totalTried / quizzes.length) * 100)}%`, background: 'linear-gradient(90deg,#667eea,#764ba2)', borderRadius: '8px', height: '100%', transition: 'width 0.6s' }} />
          </div>
        </div>
      )}

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '18px', alignItems: 'center' }}>
        {/* Search */}
        <div style={{ display: 'flex', background: 'white', border: '2px solid #e1e4e8', borderRadius: '10px', alignItems: 'center', padding: '0 4px', flex: '1', minWidth: '180px' }}>
          <span style={{ padding: '0 10px', color: '#aaa' }}>🔍</span>
          <input
            type="text" placeholder="Search quizzes…" value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, border: 'none', outline: 'none', padding: '8px 4px', fontSize: '13px', background: 'transparent' }}
          />
          {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: '17px', padding: '0 8px' }}>×</button>}
        </div>

        {/* Status filter */}
        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
          {[
            { id: 'all',           label: `All (${quizzes.length})` },
            { id: 'not-attempted', label: `New (${quizzes.length - totalTried})` },
            { id: 'attempted',     label: `Tried (${totalTried})` },
            { id: 'passed',        label: `Passed (${totalPassed})` },
            { id: 'failed',        label: `Failed (${totalTried - totalPassed})` },
          ].map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)}
              style={{ padding: '6px 12px', borderRadius: '14px', border: 'none', cursor: 'pointer', fontWeight: '700', fontSize: '12px',
                background: filter === f.id ? '#667eea' : '#f0f0ff',
                color:      filter === f.id ? 'white'   : '#667eea',
              }}>
              {f.label}
            </button>
          ))}
        </div>

        {/* Category */}
        <select value={selCat} onChange={e => setSelCat(e.target.value)}
          style={{ border: '2px solid #e1e4e8', borderRadius: '10px', padding: '7px 12px', fontSize: '12px', outline: 'none', background: 'white', fontWeight: '600', cursor: 'pointer' }}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        {/* Difficulty */}
        <select value={selDiff} onChange={e => setSelDiff(e.target.value)}
          style={{ border: '2px solid #e1e4e8', borderRadius: '10px', padding: '7px 12px', fontSize: '12px', outline: 'none', background: 'white', fontWeight: '600', cursor: 'pointer' }}>
          <option value="">All Levels</option>
          <option value="beginner">🟢 Beginner</option>
          <option value="intermediate">🟡 Intermediate</option>
          <option value="advanced">🔴 Advanced</option>
        </select>

        {/* Refresh */}
        <button onClick={fetchAll}
          style={{ background: 'none', border: '1px solid #e1e4e8', color: '#667eea', padding: '7px 13px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
          ↻
        </button>

        {/* Clear */}
        {(selCat || selDiff || search || filter !== 'all') && (
          <button onClick={() => { setSearch(''); setSelCat(''); setSelDiff(''); setFilter('all'); }}
            style={{ background: '#ffebee', color: '#c62828', border: '1px solid #ef9a9a', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '700' }}>
            ✕ Clear
          </button>
        )}
      </div>

      {/* Count */}
      <p style={{ color: '#888', fontSize: '13px', marginBottom: '16px' }}>
        Showing <strong style={{ color: '#1a1a2e' }}>{filtered.length}</strong> quiz{filtered.length !== 1 ? 'zes' : ''}
      </p>

      {/* Empty state — no quizzes at all */}
      {quizzes.length === 0 && (
        <div style={{ textAlign: 'center', padding: '70px', background: 'white', borderRadius: '14px', border: '1px dashed #e1e4e8' }}>
          <div style={{ fontSize: '48px', marginBottom: '14px' }}>📝</div>
          <p style={{ fontWeight: '700', fontSize: '17px', color: '#1a1a2e', marginBottom: '6px' }}>No quizzes available yet</p>
          <p style={{ color: '#888', fontSize: '13px', marginBottom: '20px' }}>
            The admin hasn't added any quizzes yet. Check back soon!
          </p>
          <button onClick={() => navigate('/learning-materials')}
            style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' }}>
            Browse Learning Materials
          </button>
        </div>
      )}

      {/* Empty state — filters returned nothing */}
      {quizzes.length > 0 && filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '50px', background: 'white', borderRadius: '14px', border: '1px dashed #e1e4e8', color: '#999' }}>
          <div style={{ fontSize: '36px', marginBottom: '12px' }}>🔍</div>
          <p style={{ fontWeight: '700', fontSize: '15px', color: '#1a1a2e', marginBottom: '8px' }}>No quizzes match your filters</p>
          <button onClick={() => { setSearch(''); setSelCat(''); setSelDiff(''); setFilter('all'); }}
            style={{ background: 'none', border: '1px solid #667eea', color: '#667eea', padding: '8px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>
            Clear Filters
          </button>
        </div>
      )}

      {/* Quiz grid */}
      {filtered.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '18px' }}>
          {filtered.map(q => (
            <QuizCard
              key={q._id}
              quiz={q}
              attempt={bestAttemptMap[q._id] || null}
              onStart={handleStart}
            />
          ))}
        </div>
      )}

      {/* Footer link */}
      {filtered.length > 0 && (
        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <button onClick={() => navigate('/jobseeker-dashboard', { state: { section: 'quiz-results' } })}
            style={{ background: 'none', border: '2px solid #667eea', color: '#667eea', padding: '10px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '13px' }}>
            View My Quiz History →
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizBrowser;
