import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import axiosInstance from '../utils/axiosInstance';

/* ── Helpers ──────────────────────────────────────────────────────────────── */
const pad = n => String(n).padStart(2, '0');
const fmtTime = secs => `${pad(Math.floor(secs / 60))}:${pad(secs % 60)}`;

const GRADE = pct => {
  if (pct >= 90) return { label: 'Excellent! 🏆', color: '#1b5e20', bg: '#e8f5e9' };
  if (pct >= 75) return { label: 'Great Job! 🎉', color: '#2e7d32', bg: '#f1f8e9' };
  if (pct >= 60) return { label: 'Passed ✅',     color: '#e65100', bg: '#fff3e0' };
  return               { label: 'Keep Practising 📚', color: '#b71c1c', bg: '#ffebee' };
};

/* ════════════════════════════ QuizPlayerPage ════════════════════════════════ */
const QuizPlayerPage = () => {
  const { quizId }  = useParams();
  const navigate    = useNavigate();

  /* ── States ── */
  const [phase, setPhase]     = useState('loading'); // loading | intro | playing | result | error
  const [quiz,  setQuiz]      = useState(null);
  const [answers, setAnswers] = useState([]);        // selectedOption per question index
  const [current, setCurrent] = useState(0);
  const [timeLeft, setTimeLeft]= useState(0);
  const [result,  setResult]  = useState(null);
  const [submitting, setSub]  = useState(false);
  const [errMsg,  setErrMsg]  = useState('');
  const startRef  = useRef(null);
  const timerRef  = useRef(null);

  /* ── Load quiz ── */
  useEffect(() => {
    (async () => {
      try {
        const res = await axiosInstance.get(`/quizzes/${quizId}`);
        const q   = res.data?.data;
        if (!q) throw new Error('Quiz not found');
        setQuiz(q);
        setAnswers(new Array(q.questions.length).fill(-1));
        setTimeLeft(q.timeLimit > 0 ? q.timeLimit * 60 : 0);
        setPhase('intro');
      } catch (err) {
        setErrMsg(err.response?.data?.message || 'Failed to load quiz.');
        setPhase('error');
      }
    })();
  }, [quizId]);

  /* ── Countdown timer ── */
  const handleTimeUp = useCallback(() => submitQuiz(true), []); // eslint-disable-line

  useEffect(() => {
    if (phase !== 'playing' || !quiz?.timeLimit) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase, quiz, handleTimeUp]);

  /* ── Start quiz ── */
  const startQuiz = () => {
    startRef.current = Date.now();
    setPhase('playing');
  };

  /* ── Select answer ── */
  const selectOption = (optIdx) => {
    setAnswers(prev => { const a = [...prev]; a[current] = optIdx; return a; });
  };

  /* ── Navigate questions ── */
  const goTo    = idx => setCurrent(idx);
  const goNext  = () => { if (current < quiz.questions.length - 1) setCurrent(c => c+1); };
  const goPrev  = () => { if (current > 0) setCurrent(c => c-1); };

  /* ── Submit quiz ── */
  const submitQuiz = async (autoSubmit = false) => {
    if (submitting) return;
    clearInterval(timerRef.current);
    try {
      setSub(true);
      const timeTaken = startRef.current ? Math.round((Date.now() - startRef.current) / 1000) : 0;
      const payload   = {
        answers: answers.map((selectedOption, questionIndex) => ({ questionIndex, selectedOption })),
        timeTaken,
      };
      const res = await axiosInstance.post(`/quizzes/${quizId}/submit`, payload);
      setResult(res.data?.data);
      setPhase('result');
    } catch (err) {
      setErrMsg(err.response?.data?.message || 'Submission failed. Please try again.');
      setPhase('error');
    } finally {
      setSub(false);
    }
  };

  const answered  = answers.filter(a => a !== -1).length;
  const progress  = quiz ? Math.round((answered / quiz.questions.length) * 100) : 0;
  const timerPct  = quiz?.timeLimit > 0 ? (timeLeft / (quiz.timeLimit * 60)) * 100 : 100;
  const timerCol  = timerPct > 33 ? '#28a745' : timerPct > 15 ? '#ffc107' : '#dc3545';

  /* ════════════ LOADING ════════════ */
  if (phase === 'loading') return (
    <><Navbar />
    <main style={mainStyle}>
      <div style={{ textAlign:'center', padding:'80px', color:'#999' }}>
        <div style={{ fontSize:'48px', marginBottom:'16px' }}>⏳</div>
        <p style={{ fontSize:'18px' }}>Loading quiz…</p>
      </div>
    </main><Footer /></>
  );

  /* ════════════ ERROR ════════════ */
  if (phase === 'error') return (
    <><Navbar />
    <main style={mainStyle}>
      <div style={{ maxWidth:'520px', margin:'80px auto', textAlign:'center', padding:'20px' }}>
        <div style={{ fontSize:'56px', marginBottom:'18px' }}>😕</div>
        <h2 style={{ fontSize:'22px', fontWeight:'800', color:'#1a1a2e', marginBottom:'10px' }}>Oops!</h2>
        <p style={{ color:'#666', marginBottom:'28px' }}>{errMsg}</p>
        <button onClick={() => navigate(-1)} style={btnPurple}>← Go Back</button>
      </div>
    </main><Footer /></>
  );

  /* ════════════ INTRO ════════════ */
  if (phase === 'intro') return (
    <><Navbar />
    <main style={mainStyle}>
      <div style={{ maxWidth:'600px', margin:'0 auto', padding:'40px 20px' }}>
        <div style={{ background:'white', borderRadius:'20px', boxShadow:'0 8px 32px rgba(0,0,0,0.1)', overflow:'hidden' }}>
          {/* Header */}
          <div style={{ background:'linear-gradient(135deg,#667eea,#764ba2)', padding:'36px 32px', textAlign:'center' }}>
            <div style={{ fontSize:'52px', marginBottom:'12px' }}>📝</div>
            <h1 style={{ color:'white', fontWeight:'900', fontSize:'24px', marginBottom:'6px' }}>{quiz.title}</h1>
            {quiz.materialId && (
              <p style={{ color:'rgba(255,255,255,0.8)', fontSize:'14px', margin:0 }}>
                📚 {quiz.materialId.title}
              </p>
            )}
          </div>
          {/* Details */}
          <div style={{ padding:'32px' }}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px', marginBottom:'24px' }}>
              {[
                { icon:'❓', label:'Questions',  value: quiz.questions.length },
                { icon:'⏱',  label:'Time Limit', value: quiz.timeLimit > 0 ? `${quiz.timeLimit} minutes` : 'No limit' },
                { icon:'🎯', label:'Category',   value: quiz.category },
                { icon:'📊', label:'Difficulty', value: quiz.difficulty?.charAt(0).toUpperCase() + quiz.difficulty?.slice(1) },
              ].map(f => (
                <div key={f.label} style={{ background:'#f8f9ff', borderRadius:'12px', padding:'16px', textAlign:'center' }}>
                  <div style={{ fontSize:'24px', marginBottom:'4px' }}>{f.icon}</div>
                  <div style={{ fontSize:'11px', color:'#999', fontWeight:'700', textTransform:'uppercase', marginBottom:'3px' }}>{f.label}</div>
                  <div style={{ fontWeight:'800', color:'#1a1a2e', fontSize:'15px', textTransform:'capitalize' }}>{f.value}</div>
                </div>
              ))}
            </div>
            {quiz.description && (
              <p style={{ color:'#555', fontSize:'14px', lineHeight:'1.7', marginBottom:'24px', background:'#f8f9ff', padding:'14px', borderRadius:'10px' }}>
                {quiz.description}
              </p>
            )}
            <div style={{ background:'#fff8e1', border:'1px solid #ffcc02', borderRadius:'10px', padding:'14px 16px', marginBottom:'24px', fontSize:'13px', color:'#555', lineHeight:'1.7' }}>
              <strong>Instructions:</strong>
              <ul style={{ margin:'6px 0 0', paddingLeft:'18px' }}>
                <li>Select one answer per question.</li>
                <li>You can navigate between questions freely.</li>
                {quiz.timeLimit > 0 && <li>Auto-submits when the timer runs out.</li>}
                <li>Results and explanations shown immediately after submission.</li>
                <li>You need <strong>60%</strong> to pass.</li>
              </ul>
            </div>
            <button onClick={startQuiz} style={{ ...btnPurple, width:'100%', padding:'15px', fontSize:'16px' }}>
              🚀 Start Quiz
            </button>
          </div>
        </div>
      </div>
    </main><Footer /></>
  );

  /* ════════════ PLAYING ════════════ */
  if (phase === 'playing') {
    const q      = quiz.questions[current];
    const selAns = answers[current];

    return (
      <><Navbar />
      <main style={mainStyle}>
        <div style={{ maxWidth:'760px', margin:'0 auto', padding:'24px 20px' }}>

          {/* ── Top bar ── */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px', flexWrap:'wrap', gap:'10px' }}>
            <div>
              <h2 style={{ fontWeight:'800', color:'#1a1a2e', fontSize:'18px', margin:0 }}>{quiz.title}</h2>
              <p style={{ color:'#888', fontSize:'13px', margin:'2px 0 0' }}>
                Question {current + 1} of {quiz.questions.length}
              </p>
            </div>
            {/* Timer */}
            {quiz.timeLimit > 0 && (
              <div style={{ display:'flex', alignItems:'center', gap:'10px', background:'white', borderRadius:'12px', padding:'10px 18px', boxShadow:'0 2px 8px rgba(0,0,0,0.08)' }}>
                <span style={{ fontSize:'20px' }}>⏱</span>
                <span style={{ fontWeight:'900', fontSize:'22px', color:timerCol, fontVariantNumeric:'tabular-nums' }}>
                  {fmtTime(timeLeft)}
                </span>
              </div>
            )}
          </div>

          {/* ── Answered progress bar ── */}
          <div style={{ background:'white', borderRadius:'12px', padding:'14px 18px', marginBottom:'16px', boxShadow:'0 2px 8px rgba(0,0,0,0.06)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'12px', color:'#666', marginBottom:'6px' }}>
              <span><strong>{answered}</strong> answered</span>
              <span><strong>{quiz.questions.length - answered}</strong> remaining</span>
            </div>
            <div style={{ background:'#f0f0ff', borderRadius:'8px', height:'8px' }}>
              <div style={{ width:`${progress}%`, background:'linear-gradient(90deg,#667eea,#764ba2)', borderRadius:'8px', height:'100%', transition:'width 0.3s' }} />
            </div>
          </div>

          {/* ── Question navigator dots ── */}
          <div style={{ display:'flex', gap:'6px', flexWrap:'wrap', marginBottom:'16px' }}>
            {quiz.questions.map((_, qi) => {
              const isAnswered = answers[qi] !== -1;
              const isCurrent  = qi === current;
              return (
                <button key={qi} onClick={() => goTo(qi)}
                  style={{ width:'34px', height:'34px', borderRadius:'8px', border:'none', cursor:'pointer', fontWeight:'700', fontSize:'13px',
                    background: isCurrent  ? 'linear-gradient(135deg,#667eea,#764ba2)' :
                                isAnswered ? '#28a745' : '#f0f0ff',
                    color:      isCurrent || isAnswered ? 'white' : '#667eea',
                    boxShadow:  isCurrent ? '0 2px 8px rgba(102,126,234,0.5)' : 'none',
                    transform:  isCurrent ? 'scale(1.1)' : 'scale(1)',
                    transition: 'all 0.15s',
                  }}>
                  {qi + 1}
                </button>
              );
            })}
          </div>

          {/* ── Question card ── */}
          <div style={{ background:'white', borderRadius:'16px', padding:'28px', boxShadow:'0 4px 20px rgba(0,0,0,0.08)', marginBottom:'16px' }}>
            <div style={{ display:'flex', gap:'12px', alignItems:'flex-start', marginBottom:'24px' }}>
              <span style={{ background:'linear-gradient(135deg,#667eea,#764ba2)', color:'white', borderRadius:'10px', padding:'6px 12px', fontWeight:'800', fontSize:'14px', flexShrink:0 }}>
                Q{current + 1}
              </span>
              <p style={{ fontWeight:'700', fontSize:'17px', color:'#1a1a2e', lineHeight:'1.5', margin:0 }}>{q.question}</p>
            </div>

            {/* Options */}
            <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
              {q.options.map((opt, oi) => {
                const isSelected = selAns === oi;
                return (
                  <button key={oi} onClick={() => selectOption(oi)}
                    style={{ display:'flex', alignItems:'center', gap:'14px', padding:'14px 18px', borderRadius:'12px', cursor:'pointer', textAlign:'left', fontWeight: isSelected ? '700' : '500', fontSize:'15px',
                      border:     `2px solid ${isSelected ? '#667eea' : '#e8eaf0'}`,
                      background: isSelected ? 'linear-gradient(135deg,#f0f0ff,#e8eaff)' : 'white',
                      color:      isSelected ? '#1a1a2e' : '#444',
                      transition: 'all 0.15s',
                      transform:  isSelected ? 'scale(1.01)' : 'scale(1)',
                    }}
                    onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background='#f8f9ff'; }}
                    onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background='white'; }}
                  >
                    <span style={{ width:'30px', height:'30px', borderRadius:'50%', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'800', fontSize:'13px',
                      background: isSelected ? 'linear-gradient(135deg,#667eea,#764ba2)' : '#f0f0ff',
                      color:      isSelected ? 'white' : '#667eea',
                    }}>
                      {String.fromCharCode(65 + oi)}
                    </span>
                    {opt.text}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Nav buttons ── */}
          <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
            <button onClick={goPrev} disabled={current === 0}
              style={{ ...btnOutline, opacity: current === 0 ? 0.4 : 1 }}>← Prev</button>
            <button onClick={goNext} disabled={current === quiz.questions.length - 1}
              style={{ ...btnOutline, opacity: current === quiz.questions.length - 1 ? 0.4 : 1 }}>Next →</button>
            <div style={{ marginLeft:'auto', display:'flex', gap:'10px' }}>
              <button onClick={() => { if (window.confirm('Submit the quiz now? Unanswered questions will be marked wrong.')) submitQuiz(); }}
                disabled={submitting}
                style={{ ...btnPurple, padding:'11px 28px', opacity: submitting ? 0.7 : 1 }}>
                {submitting ? 'Submitting…' : `Submit Quiz (${answered}/${quiz.questions.length})`}
              </button>
            </div>
          </div>
        </div>
      </main><Footer /></>
    );
  }

  /* ════════════ RESULT ════════════ */
  if (phase === 'result' && result) {
    const grade    = GRADE(result.percentage);
    const passed   = result.passed;
    const scoreBar = Math.min(result.percentage, 100);

    return (
      <><Navbar />
      <main style={mainStyle}>
        <div style={{ maxWidth:'760px', margin:'0 auto', padding:'24px 20px' }}>

          {/* Score card */}
          <div style={{ background:'white', borderRadius:'20px', boxShadow:'0 8px 32px rgba(0,0,0,0.1)', overflow:'hidden', marginBottom:'24px' }}>
            <div style={{ background: passed ? 'linear-gradient(135deg,#28a745,#1b5e20)' : 'linear-gradient(135deg,#ff6b6b,#c62828)', padding:'36px 28px', textAlign:'center' }}>
              <div style={{ fontSize:'56px', marginBottom:'12px' }}>{passed ? '🎉' : '📚'}</div>
              <h1 style={{ color:'white', fontWeight:'900', fontSize:'26px', marginBottom:'6px' }}>{grade.label}</h1>
              <p style={{ color:'rgba(255,255,255,0.85)', fontSize:'15px', margin:0 }}>{quiz.title}</p>
            </div>

            <div style={{ padding:'28px' }}>
              {/* Score visual */}
              <div style={{ textAlign:'center', marginBottom:'28px' }}>
                <div style={{ fontSize:'54px', fontWeight:'900', color: passed ? '#28a745' : '#c62828', lineHeight:1 }}>
                  {result.percentage}%
                </div>
                <div style={{ color:'#888', fontSize:'15px', marginTop:'4px' }}>
                  {result.score} / {result.totalQuestions} correct
                </div>
                <div style={{ background:'#f0f0f0', borderRadius:'12px', height:'12px', marginTop:'12px' }}>
                  <div style={{ width:`${scoreBar}%`, background: passed ? 'linear-gradient(90deg,#28a745,#43a047)' : 'linear-gradient(90deg,#ff6b6b,#c62828)', borderRadius:'12px', height:'100%', transition:'width 1s ease' }} />
                </div>
                <div style={{ fontSize:'11px', color:'#aaa', marginTop:'6px' }}>Pass mark: 60%</div>
              </div>

              {/* Stats row */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(120px,1fr))', gap:'12px', marginBottom:'28px' }}>
                {[
                  { icon:'✅', label:'Correct',   value: result.score,                   color:'#28a745' },
                  { icon:'❌', label:'Wrong',      value: result.totalQuestions - result.score, color:'#ff6b6b' },
                  { icon:'⏱',  label:'Time Taken', value: result.attempt?.timeTaken > 0 ? fmtTime(result.attempt.timeTaken) : '—', color:'#667eea' },
                  { icon:'🏅', label:'Result',     value: passed ? 'PASSED' : 'FAILED',  color: passed ? '#28a745' : '#c62828' },
                ].map(s => (
                  <div key={s.label} style={{ background:`${s.color}12`, border:`1px solid ${s.color}30`, borderRadius:'12px', padding:'14px', textAlign:'center' }}>
                    <div style={{ fontSize:'20px', marginBottom:'3px' }}>{s.icon}</div>
                    <div style={{ fontWeight:'800', color:s.color, fontSize:'18px' }}>{s.value}</div>
                    <div style={{ fontSize:'11px', color:'#888', fontWeight:'600', textTransform:'uppercase', marginTop:'2px' }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Action buttons */}
              <div style={{ display:'flex', gap:'12px', flexWrap:'wrap' }}>
                <button onClick={() => navigate('/learning-materials')} style={{ ...btnOutline, flex:1 }}>
                  📚 Back to Materials
                </button>
                <button onClick={() => navigate('/jobseeker-dashboard')} style={{ ...btnOutline, flex:1 }}>
                  🏠 My Dashboard
                </button>
                <button onClick={() => { setPhase('intro'); setAnswers(new Array(quiz.questions.length).fill(-1)); setCurrent(0); setTimeLeft(quiz.timeLimit > 0 ? quiz.timeLimit * 60 : 0); setResult(null); }}
                  style={{ ...btnPurple, flex:1 }}>
                  🔄 Retry Quiz
                </button>
              </div>
            </div>
          </div>

          {/* Per-question breakdown */}
          <h2 style={{ fontWeight:'800', fontSize:'20px', color:'#1a1a2e', marginBottom:'16px' }}>
            📋 Question Review
          </h2>
          <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
            {result.questions.map((q, qi) => {
              const graded    = result.gradedAnswers?.find(a => a.questionIndex === qi);
              const userAns   = graded?.selectedOption ?? -1;
              const correct   = q.correctAnswer;
              const isCorrect = graded?.isCorrect;

              return (
                <div key={qi} style={{ background:'white', borderRadius:'14px', overflow:'hidden', boxShadow:'0 2px 10px rgba(0,0,0,0.06)', border:`2px solid ${isCorrect ? '#a5d6a7' : '#ef9a9a'}` }}>
                  {/* Question header */}
                  <div style={{ background: isCorrect ? '#e8f5e9' : '#ffebee', padding:'14px 18px', display:'flex', alignItems:'flex-start', gap:'12px' }}>
                    <span style={{ fontSize:'20px', flexShrink:0 }}>{isCorrect ? '✅' : '❌'}</span>
                    <div style={{ flex:1 }}>
                      <span style={{ fontSize:'11px', color:'#888', fontWeight:'700', textTransform:'uppercase' }}>Q{qi+1}</span>
                      <p style={{ fontWeight:'700', color:'#1a1a2e', fontSize:'15px', margin:'2px 0 0', lineHeight:'1.4' }}>{q.question}</p>
                    </div>
                  </div>

                  {/* Options */}
                  <div style={{ padding:'14px 18px' }}>
                    <div style={{ display:'flex', flexDirection:'column', gap:'6px', marginBottom: q.explanation ? '12px' : 0 }}>
                      {q.options.map((opt, oi) => {
                        const isUserPick    = userAns === oi;
                        const isCorrectOpt  = correct  === oi;
                        const bg = isCorrectOpt ? '#e8f5e9' : isUserPick && !isCorrectOpt ? '#ffebee' : '#f8f9ff';
                        const border = isCorrectOpt ? '#66bb6a' : isUserPick && !isCorrectOpt ? '#ef9a9a' : '#e8eaf0';

                        return (
                          <div key={oi} style={{ display:'flex', alignItems:'center', gap:'10px', padding:'10px 14px', borderRadius:'8px', background:bg, border:`1.5px solid ${border}` }}>
                            <span style={{ width:'26px', height:'26px', borderRadius:'50%', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'800', fontSize:'12px',
                              background: isCorrectOpt ? '#28a745' : isUserPick ? '#ef9a9a' : '#f0f0ff',
                              color: isCorrectOpt ? 'white' : isUserPick ? '#c62828' : '#667eea',
                            }}>
                              {String.fromCharCode(65 + oi)}
                            </span>
                            <span style={{ fontSize:'14px', fontWeight: (isCorrectOpt || isUserPick) ? '700' : '400', color:'#333', flex:1 }}>
                              {opt.text}
                            </span>
                            {isCorrectOpt && <span style={{ fontSize:'16px' }}>✅</span>}
                            {isUserPick && !isCorrectOpt && <span style={{ fontSize:'16px' }}>👆</span>}
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    {q.explanation && (
                      <div style={{ background:'linear-gradient(135deg,#f3e5f5,#e8eaf6)', border:'1px solid #ce93d8', borderRadius:'10px', padding:'12px 14px', marginTop:'10px' }}>
                        <div style={{ fontSize:'12px', fontWeight:'700', color:'#6c3483', textTransform:'uppercase', marginBottom:'4px' }}>💡 Explanation</div>
                        <div style={{ color:'#333', fontSize:'13px', lineHeight:'1.7' }}>{q.explanation}</div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom nav */}
          <div style={{ display:'flex', gap:'12px', marginTop:'24px', flexWrap:'wrap' }}>
            <button onClick={() => navigate('/learning-materials')} style={{ ...btnOutline, flex:1 }}>📚 Back to Materials</button>
            <button onClick={() => navigate('/jobseeker-dashboard')} style={{ ...btnPurple, flex:1 }}>View My Results →</button>
          </div>
        </div>
      </main><Footer /></>
    );
  }

  return null;
};

/* ── Style constants ── */
const mainStyle = { minHeight:'calc(100vh - 60px)', background:'#f8f9ff' };
const btnPurple = { background:'linear-gradient(135deg,#667eea,#764ba2)', color:'white', border:'none', padding:'12px 24px', borderRadius:'10px', cursor:'pointer', fontWeight:'700', fontSize:'14px' };
const btnOutline= { background:'white', color:'#667eea', border:'2px solid #c5cae9', padding:'11px 20px', borderRadius:'10px', cursor:'pointer', fontWeight:'700', fontSize:'14px' };

export default QuizPlayerPage;
