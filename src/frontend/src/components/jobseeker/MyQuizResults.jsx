import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';

const fmtDate = d =>
  d ? new Date(d).toLocaleString('en-IN', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }) : '—';

const fmtTime = secs => {
  if (!secs || secs === 0) return '—';
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
};

const DIFF_COLORS = {
  beginner:     { color:'#28a745', bg:'#e8f5e9' },
  intermediate: { color:'#ffc107', bg:'#fff8e1' },
  advanced:     { color:'#ff6b6b', bg:'#ffebee' },
};

const MyQuizResults = () => {
  const navigate = useNavigate();
  const [attempts, setAttempts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [filter,   setFilter]   = useState('all'); // all | passed | failed
  const [search,   setSearch]   = useState('');

  useEffect(() => { fetchAttempts(); }, []);

  const fetchAttempts = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/quizzes/my/attempts');
      setAttempts(res.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load quiz history.');
    } finally { setLoading(false); }
  };

  /* ── Derived stats ── */
  const total    = attempts.length;
  const passed   = attempts.filter(a => a.passed).length;
  const avgPct   = total > 0 ? Math.round(attempts.reduce((s,a) => s + a.percentage, 0) / total) : 0;
  const best     = total > 0 ? Math.max(...attempts.map(a => a.percentage)) : 0;

  /* ── Filtered list ── */
  const displayed = attempts.filter(a => {
    if (filter === 'passed' && !a.passed) return false;
    if (filter === 'failed' &&  a.passed) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        (a.quizId?.title      || '').toLowerCase().includes(q) ||
        (a.quizId?.category   || '').toLowerCase().includes(q) ||
        (a.materialId?.title  || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  if (loading) return (
    <div style={{ textAlign:'center', padding:'60px', color:'#999' }}>
      <div style={{ fontSize:'36px', marginBottom:'12px' }}>⏳</div>
      Loading your quiz history…
    </div>
  );

  return (
    <div>
      {error && <div style={alertRed}>{error}</div>}

      {/* Summary stat cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))', gap:'12px', marginBottom:'24px' }}>
        {[
          { label:'Total Attempts', value: total,         color:'#667eea' },
          { label:'Passed',         value: passed,        color:'#28a745' },
          { label:'Failed',         value: total - passed,color:'#ff6b6b' },
          { label:'Average Score',  value: `${avgPct}%`,  color:'#764ba2' },
          { label:'Best Score',     value: `${best}%`,    color:'#ffc107' },
        ].map((s,i) => (
          <div key={i} style={{ background:`${s.color}12`, border:`1px solid ${s.color}25`, borderRadius:'12px', padding:'14px', textAlign:'center' }}>
            <div style={{ fontSize:'22px', fontWeight:'800', color:s.color }}>{s.value}</div>
            <div style={{ fontSize:'11px', color:'#666', fontWeight:'600', marginTop:'3px', textTransform:'uppercase', letterSpacing:'0.4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      {total > 0 && (
        <div style={{ background:'white', borderRadius:'12px', padding:'16px 20px', marginBottom:'20px', boxShadow:'0 2px 8px rgba(0,0,0,0.05)' }}>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:'13px', color:'#555', marginBottom:'6px' }}>
            <span>Pass rate: <strong style={{ color:'#28a745' }}>{Math.round((passed/total)*100)}%</strong></span>
            <span>{passed} passed · {total - passed} failed</span>
          </div>
          <div style={{ background:'#f0f0f0', borderRadius:'8px', height:'10px' }}>
            <div style={{ width:`${Math.round((passed/total)*100)}%`, background:'linear-gradient(90deg,#28a745,#43a047)', borderRadius:'8px', height:'100%', transition:'width 0.8s ease' }} />
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div style={{ display:'flex', gap:'10px', flexWrap:'wrap', alignItems:'center', marginBottom:'20px' }}>
        <div style={{ flex:1, minWidth:'180px', display:'flex', background:'white', border:'2px solid #e1e4e8', borderRadius:'10px', alignItems:'center', padding:'0 4px' }}>
          <span style={{ padding:'0 10px', color:'#aaa' }}>🔍</span>
          <input type="text" placeholder="Search quiz title or category…" value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex:1, border:'none', outline:'none', padding:'9px 4px', fontSize:'13px', background:'transparent' }} />
          {search && <button onClick={()=>setSearch('')} style={{ background:'none', border:'none', color:'#aaa', cursor:'pointer', fontSize:'17px', padding:'0 8px' }}>×</button>}
        </div>
        <div style={{ display:'flex', gap:'6px' }}>
          {['all','passed','failed'].map(f => (
            <button key={f} onClick={()=>setFilter(f)}
              style={{ padding:'7px 14px', borderRadius:'14px', border:'none', cursor:'pointer', fontWeight:'700', fontSize:'12px', textTransform:'capitalize',
                background: filter===f ? '#667eea' : '#f0f0ff',
                color:      filter===f ? 'white'   : '#667eea',
              }}>
              {f} {f==='all' ? `(${total})` : f==='passed' ? `(${passed})` : `(${total-passed})`}
            </button>
          ))}
        </div>
        <button onClick={fetchAttempts}
          style={{ background:'none', border:'1px solid #e1e4e8', color:'#667eea', padding:'8px 14px', borderRadius:'8px', cursor:'pointer', fontSize:'12px', fontWeight:'600' }}>
          ↻ Refresh
        </button>
      </div>

      {/* Empty state */}
      {total === 0 && !loading && (
        <div style={{ textAlign:'center', padding:'70px', background:'#f8f9ff', borderRadius:'16px', border:'1px dashed #e1e4e8' }}>
          <div style={{ fontSize:'48px', marginBottom:'14px' }}>📝</div>
          <p style={{ fontWeight:'700', fontSize:'17px', color:'#1a1a2e', marginBottom:'8px' }}>No quiz attempts yet</p>
          <p style={{ color:'#888', fontSize:'13px', marginBottom:'22px' }}>Go to Learning Materials to take your first quiz!</p>
          <button onClick={() => navigate('/learning-materials')}
            style={{ background:'linear-gradient(135deg,#667eea,#764ba2)', color:'white', border:'none', padding:'11px 26px', borderRadius:'10px', cursor:'pointer', fontWeight:'700', fontSize:'14px' }}>
            Browse Materials & Quizzes →
          </button>
        </div>
      )}

      {/* No filter match */}
      {total > 0 && displayed.length === 0 && (
        <div style={{ textAlign:'center', padding:'40px', background:'#f8f9ff', borderRadius:'12px', border:'1px dashed #e1e4e8', color:'#999' }}>
          <p style={{ fontWeight:'600' }}>No attempts match your current filter.</p>
          <button onClick={()=>{ setFilter('all'); setSearch(''); }}
            style={{ marginTop:'10px', background:'none', border:'1px solid #667eea', color:'#667eea', padding:'7px 16px', borderRadius:'8px', cursor:'pointer', fontSize:'13px', fontWeight:'600' }}>
            Clear Filters
          </button>
        </div>
      )}

      {/* Attempts list */}
      {displayed.length > 0 && (
        <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
          {displayed.map((attempt, i) => {
            const diff  = DIFF_COLORS[attempt.quizId?.difficulty] || DIFF_COLORS.beginner;
            const score = attempt.percentage;

            return (
              <div key={attempt._id} style={{
                background:'white', borderRadius:'14px', overflow:'hidden',
                boxShadow:'0 3px 12px rgba(0,0,0,0.06)',
                border:`2px solid ${attempt.passed ? '#a5d6a7' : '#ef9a9a'}`,
                borderLeft:`5px solid ${attempt.passed ? '#28a745' : '#dc3545'}`,
              }}>
                <div style={{ padding:'18px 20px', display:'flex', gap:'16px', alignItems:'center', flexWrap:'wrap' }}>

                  {/* Score ring */}
                  <div style={{ width:'64px', height:'64px', borderRadius:'50%', flexShrink:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
                    background: attempt.passed ? 'linear-gradient(135deg,#28a745,#1b5e20)' : 'linear-gradient(135deg,#ff6b6b,#c62828)',
                    boxShadow: `0 4px 12px ${attempt.passed ? 'rgba(40,167,69,0.35)' : 'rgba(220,53,69,0.35)'}`,
                  }}>
                    <div style={{ color:'white', fontWeight:'900', fontSize:'18px', lineHeight:1 }}>{score}%</div>
                    <div style={{ color:'rgba(255,255,255,0.85)', fontSize:'10px', fontWeight:'700' }}>{attempt.passed ? 'PASS' : 'FAIL'}</div>
                  </div>

                  {/* Info */}
                  <div style={{ flex:1, minWidth:'150px' }}>
                    <div style={{ fontWeight:'800', color:'#1a1a2e', fontSize:'15px', marginBottom:'3px' }}>
                      {attempt.quizId?.title || 'Quiz'}
                    </div>
                    {attempt.materialId && (
                      <div style={{ fontSize:'12px', color:'#667eea', fontWeight:'600', marginBottom:'3px' }}>
                        📚 {attempt.materialId.title}
                      </div>
                    )}
                    <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', alignItems:'center' }}>
                      <span style={{ ...diff, padding:'2px 9px', borderRadius:'8px', fontSize:'11px', fontWeight:'700', textTransform:'capitalize' }}>
                        {attempt.quizId?.difficulty || 'beginner'}
                      </span>
                      <span style={{ color:'#888', fontSize:'11px' }}>{attempt.quizId?.category}</span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div style={{ display:'flex', gap:'16px', flexWrap:'wrap' }}>
                    {[
                      { label:'Score',     value:`${attempt.score}/${attempt.totalQuestions}` },
                      { label:'Time',      value: fmtTime(attempt.timeTaken) },
                      { label:'Completed', value: fmtDate(attempt.completedAt) },
                    ].map(f => (
                      <div key={f.label} style={{ textAlign:'center' }}>
                        <div style={{ fontWeight:'700', color:'#1a1a2e', fontSize:'13px' }}>{f.value}</div>
                        <div style={{ fontSize:'10px', color:'#aaa', fontWeight:'600', textTransform:'uppercase', marginTop:'1px' }}>{f.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Retake button */}
                  <button onClick={() => navigate(`/quiz/${attempt.quizId?._id}`)}
                    style={{ background:attempt.passed ? '#f0f0ff' : 'linear-gradient(135deg,#ff6b6b,#c62828)',
                      color: attempt.passed ? '#667eea' : 'white',
                      border: attempt.passed ? '1px solid #c5cae9' : 'none',
                      padding:'8px 16px', borderRadius:'8px', cursor:'pointer', fontWeight:'700', fontSize:'12px', whiteSpace:'nowrap' }}>
                    {attempt.passed ? '↩ Retake' : '🔄 Try Again'}
                  </button>
                </div>

                {/* Score bar */}
                <div style={{ height:'4px', background:'#f0f0f0' }}>
                  <div style={{ width:`${score}%`, height:'100%', background: attempt.passed ? 'linear-gradient(90deg,#28a745,#66bb6a)' : 'linear-gradient(90deg,#ff6b6b,#ef5350)', transition:'width 0.6s ease' }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Browse button */}
      {total > 0 && (
        <div style={{ textAlign:'center', marginTop:'28px' }}>
          <button onClick={() => navigate('/learning-materials')}
            style={{ background:'linear-gradient(135deg,#667eea,#764ba2)', color:'white', border:'none', padding:'12px 28px', borderRadius:'10px', cursor:'pointer', fontWeight:'700', fontSize:'14px' }}>
            📚 Browse More Quizzes
          </button>
        </div>
      )}
    </div>
  );
};

const alertRed = { background:'#ffebee', color:'#c62828', padding:'12px 16px', borderRadius:'8px', marginBottom:'16px', fontSize:'13px', fontWeight:'600' };

export default MyQuizResults;
