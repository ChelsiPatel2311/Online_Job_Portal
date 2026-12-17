import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';

const CATEGORIES = ['Web Development', 'Backend', 'DSA', 'Interview', 'Database', 'DevOps', 'Mobile', 'Machine Learning', 'Design', 'Other'];
const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'];
const AI_SUBJECTS = [
  'HTML',
  'CSS',
  'JavaScript',
  'React',
  'Node.js',
  'Express.js',
  'MongoDB',
  'MySQL',
  'Java',
  'Python',
  'C',
  'C++',
  'DSA',
  'Data Structures',
  'Algorithms',
  'Machine Learning',
  'Data Analytics',
  'Angular',
  'TypeScript',
  'Git & GitHub',
];
const DIFF_COLORS = {
  beginner: { color: '#28a745', bg: '#e8f5e9' },
  intermediate: { color: '#ffc107', bg: '#fff8e1' },
  advanced: { color: '#ff6b6b', bg: '#ffebee' },
};

const EMPTY_QUESTION = { question: '', options: [{ text: '' }, { text: '' }, { text: '' }, { text: '' }], correctAnswer: 0, explanation: '' };

const EMPTY_FORM = {
  title: '',
  materialId: '',
  category: 'Interview',
  difficulty: 'beginner',
  description: '',
  timeLimit: 10,

  // AI generation fields
  subject: '',
  numberOfQuestions: 10,

  questions: [EMPTY_QUESTION],
};

/* ─────────────────────────── Main Component ────────────────────────────── */
const ManageQuizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(deepClone(EMPTY_FORM));
  const [deleteId, setDeleteId] = useState(null);
  const [statsId, setStatsId] = useState(null);
  const [stats, setStats] = useState(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => { fetchQuizzes(); fetchMaterials(); }, []);

  /* ── Fetchers ── */
  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/quizzes/admin/all');
      setQuizzes(res.data?.data || []);
    } catch (err) { setError(err.response?.data?.message || 'Failed to load quizzes'); }
    finally { setLoading(false); }
  };

  const fetchMaterials = async () => {
    try {
      const res = await axiosInstance.get('/learning?limit=200');
      setMaterials(res.data?.data?.materials || []);
    } catch { /* optional */ }
  };

  const fetchStats = async (qId) => {
    try {
      const res = await axiosInstance.get(`/quizzes/admin/stats/${qId}`);
      setStats(res.data?.data);
      setStatsId(qId);
    } catch { setStats(null); }
  };

  /* ── Form helpers ── */
  const openCreate = () => { setForm(deepClone(EMPTY_FORM)); setEditId(null); setError(''); setShowForm(true); };
  const openEdit = (q) => {
    setForm({
      title: q.title || '',
      materialId: q.materialId?._id || q.materialId || '',
      category: q.category || 'Interview',
      difficulty: q.difficulty || 'beginner',
      description: q.description || '',
      timeLimit: q.timeLimit ?? 10,
      questions: q.questions?.length > 0
        ? q.questions.map(qu => ({
          question: qu.question || '',
          options: qu.options?.length >= 2 ? qu.options.map(o => ({ text: o.text || '' })) : [{ text: '' }, { text: '' }, { text: '' }, { text: '' }],
          correctAnswer: qu.correctAnswer ?? 0,
          explanation: qu.explanation || '',
        }))
        : [deepClone(EMPTY_QUESTION)],
    });
    setEditId(q._id); setError(''); setShowForm(true);
  };
  const closeForm = () => { setShowForm(false); setEditId(null); setError(''); };

  /* ── Top-level form fields ── */
  const handleField = (name, value) => setForm(p => ({ ...p, [name]: value }));

  /* ── Question helpers ── */
  const addQuestion = () =>
    setForm(p => ({ ...p, questions: [...p.questions, deepClone(EMPTY_QUESTION)] }));

  const removeQuestion = (qi) =>
    setForm(p => ({ ...p, questions: p.questions.filter((_, i) => i !== qi) }));

  const setQField = (qi, field, value) =>
    setForm(p => {
      const qs = p.questions.map((q, i) => i === qi ? { ...q, [field]: value } : q);
      return { ...p, questions: qs };
    });

  const setOptionText = (qi, oi, text) =>
    setForm(p => {
      const qs = p.questions.map((q, i) => {
        if (i !== qi) return q;
        const opts = q.options.map((o, j) => j === oi ? { text } : o);
        return { ...q, options: opts };
      });
      return { ...p, questions: qs };
    });

  const addOption = (qi) =>
    setForm(p => {
      const qs = p.questions.map((q, i) => i === qi ? { ...q, options: [...q.options, { text: '' }] } : q);
      return { ...p, questions: qs };
    });

  const removeOption = (qi, oi) =>
    setForm(p => {
      const qs = p.questions.map((q, i) => {
        if (i !== qi) return q;
        const opts = q.options.filter((_, j) => j !== oi);
        const correct = q.correctAnswer >= opts.length ? Math.max(0, opts.length - 1) : q.correctAnswer;
        return { ...q, options: opts, correctAnswer: correct };
      });
      return { ...p, questions: qs };
    });

  /* ── Submit ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError('Title is required.'); return; }
    if (form.questions.length === 0) { setError('Add at least one question.'); return; }
    for (let i = 0; i < form.questions.length; i++) {
      const q = form.questions[i];
      if (!q.question.trim()) { setError(`Question ${i + 1}: question text is required.`); return; }
      if (q.options.filter(o => o.text.trim()).length < 2) { setError(`Question ${i + 1}: at least 2 options required.`); return; }
    }
    try {
      setSaving(true); setError('');
      const payload = { ...form, questions: form.questions.map(q => ({ ...q, options: q.options.filter(o => o.text.trim()) })) };
      if (!payload.materialId) delete payload.materialId;
      if (editId) {
        await axiosInstance.put(`/quizzes/${editId}`, payload);
        setSuccess('Quiz updated!');
      } else {
        await axiosInstance.post('/quizzes', payload);
        setSuccess('Quiz created!');
      }
      closeForm(); fetchQuizzes();
      setTimeout(() => setSuccess(''), 3500);
    } catch (err) { setError(err.response?.data?.message || 'Save failed.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await axiosInstance.delete(`/quizzes/${deleteId}`);
      setQuizzes(p => p.filter(q => q._id !== deleteId));
      setDeleteId(null); setSuccess('Quiz deleted.'); setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Delete failed'); setDeleteId(null); }
  };

  const totalAttempts = quizzes.reduce((s, q) => s, 0);

  //quize
  const generateQuiz = async () => {
    if (!form.subject) {
      setError('Please select a subject.');
      return;
    }

    if (!form.difficulty) {
      setError('Please select difficulty.');
      return;
    }

    const questionCount = Number(form.numberOfQuestions);

    if (
      !Number.isInteger(questionCount) ||
      questionCount < 1 ||
      questionCount > 50
    ) {
      setError('Number of MCQs must be between 1 and 50.');
      return;
    }

    try {
      setGenerating(true);
      setError('');
      setSuccess('');

      const res = await axiosInstance.post('/quizzes/generate', {
        subject: form.subject,
        difficulty: form.difficulty,
        timeLimit: Number(form.timeLimit),
        numberOfQuestions: questionCount,
      });

      const generated = res.data?.data;

      if (!generated?.questions?.length) {
        throw new Error('No questions were generated.');
      }

      setForm(prev => ({
        ...prev,

        title:
          generated.title ||
          `${prev.subject} ${prev.difficulty} Quiz`,

        category:
          generated.category ||
          prev.category,

        description:
          generated.description ||
          `AI-generated ${prev.difficulty} quiz on ${prev.subject}.`,

        questions: generated.questions.map(q => ({
          question: q.question,
          options: q.options.map(option => ({
            text: option.text,
          })),
          correctAnswer: q.correctAnswer,
          explanation: q.explanation || '',
        })),
      }));

      setSuccess(
        `${generated.questions.length} questions generated successfully. Review them before saving.`
      );

    } catch (err) {
      console.error('Generate quiz error:', err);

      setError(
        err.response?.data?.message ||
        err.message ||
        'Failed to generate quiz.'
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div>
      {error && <div style={alert('red')}>{error}</div>}
      {success && <div style={alert('green')}>✅ {success}</div>}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '14px', marginBottom: '24px' }}>
        {[
          { label: 'Total Quizzes', value: quizzes.length, color: '#667eea' },
          { label: 'Active', value: quizzes.filter(q => q.isActive).length, color: '#28a745' },
          { label: 'Total Questions', value: quizzes.reduce((s, q) => s + (q.questions?.length || 0), 0), color: '#764ba2' },
        ].map((s, i) => (
          <div key={i} style={{ background: `${s.color}12`, border: `1px solid ${s.color}30`, borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '26px', fontWeight: '800', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '12px', color: '#666', marginTop: '3px', fontWeight: '600' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
        <button onClick={openCreate} style={btnPrimary}>+ Create Quiz</button>
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '60px', color: '#999' }}>Loading quizzes…</div>}

      {/* Quiz cards grid */}
      {!loading && quizzes.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px', background: '#f8f9ff', borderRadius: '12px', border: '1px dashed #e1e4e8', color: '#999' }}>
          No quizzes yet. Click "+ Create Quiz" to build one.
        </div>
      )}

      {!loading && quizzes.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(330px,1fr))', gap: '18px' }}>
          {quizzes.map(q => {
            const diff = DIFF_COLORS[q.difficulty] || DIFF_COLORS.beginner;
            return (
              <div key={q._id} style={{ background: 'white', borderRadius: '14px', border: '1px solid #e8eaf0', overflow: 'hidden', boxShadow: '0 3px 12px rgba(0,0,0,0.05)', opacity: q.isActive ? 1 : 0.65 }}>
                {/* Header bar */}
                <div style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', padding: '16px 18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h3 style={{ color: 'white', fontWeight: '800', fontSize: '15px', margin: 0, flex: 1, paddingRight: '8px' }}>{q.title}</h3>
                    <span style={{ ...diff, padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: '700', textTransform: 'capitalize', whiteSpace: 'nowrap', flexShrink: 0 }}>{q.difficulty}</span>
                  </div>
                  {q.materialId && (
                    <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '11px', marginTop: '4px' }}>
                      📚 {q.materialId.title || 'Linked material'}
                    </div>
                  )}
                </div>
                {/* Body */}
                <div style={{ padding: '16px 18px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                    {[
                      { label: 'Questions', value: q.questions?.length || 0 },
                      { label: 'Time Limit', value: q.timeLimit ? `${q.timeLimit} min` : 'No limit' },
                      { label: 'Category', value: q.category },
                      { label: 'Status', value: q.isActive ? '✅ Active' : '⛔ Inactive' },
                    ].map(f => (
                      <div key={f.label} style={{ background: '#f8f9ff', borderRadius: '8px', padding: '8px 12px' }}>
                        <div style={{ fontSize: '10px', color: '#999', fontWeight: '700', textTransform: 'uppercase', marginBottom: '2px' }}>{f.label}</div>
                        <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '13px' }}>{f.value}</div>
                      </div>
                    ))}
                  </div>
                  {q.description && (
                    <p style={{
                      color: '#666', fontSize: '12px', lineHeight: '1.5', marginBottom: '14px',
                      display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'
                    }}>{q.description}</p>
                  )}
                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button onClick={() => openEdit(q)} style={{ ...btnSmall, background: '#e3f2fd', color: '#1565c0' }}>✏️ Edit</button>
                    <button onClick={() => { fetchStats(q._id); }} style={{ ...btnSmall, background: '#f3e5f5', color: '#6c3483' }}>📊 Stats</button>
                    <button onClick={() => setDeleteId(q._id)} style={{ ...btnSmall, background: '#ffebee', color: '#c62828' }}>🗑️ Delete</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Stats panel ── */}
      {statsId && stats && (
        <div onClick={() => { setStatsId(null); setStats(null); }} style={overlayStyle}>
          <div onClick={e => e.stopPropagation()} style={{ ...modalBox, maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontWeight: '800', fontSize: '20px', color: '#1a1a2e', margin: 0 }}>📊 Quiz Stats</h2>
              <button onClick={() => { setStatsId(null); setStats(null); }} style={closeBtn}>×</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: '12px', marginBottom: '20px' }}>
              {[
                { label: 'Attempts', value: stats.total, color: '#667eea' },
                { label: 'Passed', value: stats.passed, color: '#28a745' },
                { label: 'Failed', value: stats.failed, color: '#ff6b6b' },
                { label: 'Avg Score', value: `${stats.avgPct}%`, color: '#764ba2' },
              ].map((s, i) => (
                <div key={i} style={{ background: `${s.color}12`, border: `1px solid ${s.color}30`, borderRadius: '10px', padding: '14px', textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', fontWeight: '800', color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: '11px', color: '#666', marginTop: '3px', fontWeight: '600' }}>{s.label}</div>
                </div>
              ))}
            </div>
            {stats.attempts?.slice(0, 5).map((a, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: i % 2 === 0 ? 'white' : '#fafafa', borderRadius: '8px', marginBottom: '4px' }}>
                <span style={{ fontWeight: '600', fontSize: '13px', color: '#1a1a2e' }}>{a.userId?.fullName || 'User'}</span>
                <span style={{ fontWeight: '800', fontSize: '13px', color: a.passed ? '#28a745' : '#ff6b6b' }}>{a.percentage}% {a.passed ? '✅' : '❌'}</span>
              </div>
            ))}
            <button onClick={() => { setStatsId(null); setStats(null); }} style={{ marginTop: '16px', width: '100%', padding: '11px', background: 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' }}>Close</button>
          </div>
        </div>
      )}

      {/* ── Create / Edit Modal ── */}
      {showForm && (
        <div onClick={closeForm} style={overlayStyle}>
          <div onClick={e => e.stopPropagation()} style={{ ...modalBox, maxWidth: '820px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px' }}>
              <h2 style={{ fontWeight: '800', fontSize: '20px', color: '#1a1a2e', margin: 0 }}>
                {editId ? '✏️ Edit Quiz' : '➕ Create Quiz'}
              </h2>
              <button onClick={closeForm} style={closeBtn}>×</button>
            </div>
            {error && <div style={alert('red')}>{error}</div>}

            <form onSubmit={handleSubmit}>
              {/* Meta */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                <div style={{ gridColumn: '1/-1' }}>
                  <div style={{
                    border: '1px solid #ddd',
                    borderRadius: '12px',
                    padding: '20px',
                    marginBottom: '20px'
                  }}>
                    <h3 style={{ marginTop: 0 }}>
                      AI Quiz Generator
                    </h3>

                    <p style={{ color: '#666', marginTop: '5px' }}>
                      Select the subject, difficulty and number of questions.
                      AI will automatically create the MCQs and explanations.
                    </p>

                    {/* Subject */}
                    <div style={{ marginBottom: '15px' }}>
                      <label>Subject</label>

                      <select
                        value={form.subject}
                        onChange={(e) =>
                          setForm(prev => ({
                            ...prev,
                            subject: e.target.value
                          }))
                        }
                        style={{
                          width: '100%',
                          padding: '10px',
                          marginTop: '5px'
                        }}
                      >
                        <option value="">
                          Select Subject
                        </option>

                        {AI_SUBJECTS.map(subject => (
                          <option key={subject} value={subject}>
                            {subject}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Difficulty */}
                    <div style={{ marginBottom: '15px' }}>
                      <label>Difficulty</label>

                      <select
                        value={form.difficulty}
                        onChange={(e) =>
                          setForm(prev => ({
                            ...prev,
                            difficulty: e.target.value
                          }))
                        }
                        style={{
                          width: '100%',
                          padding: '10px',
                          marginTop: '5px'
                        }}
                      >
                        {DIFFICULTIES.map(level => (
                          <option key={level} value={level}>
                            {level.charAt(0).toUpperCase() + level.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Time */}
                    <div style={{ marginBottom: '15px' }}>
                      <label>Time Limit (minutes)</label>

                      <input
                        type="number"
                        min="0"
                        max="180"
                        value={form.timeLimit}
                        onChange={(e) =>
                          setForm(prev => ({
                            ...prev,
                            timeLimit: e.target.value
                          }))
                        }
                        style={{
                          width: '100%',
                          padding: '10px',
                          marginTop: '5px'
                        }}
                      />
                    </div>

                    {/* Number of MCQs */}
                    <div style={{ marginBottom: '15px' }}>
                      <label>Number of MCQs</label>

                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={form.numberOfQuestions}
                        onChange={(e) =>
                          setForm(prev => ({
                            ...prev,
                            numberOfQuestions: e.target.value
                          }))
                        }
                        style={{
                          width: '100%',
                          padding: '10px',
                          marginTop: '5px'
                        }}
                      />
                    </div>

                    {/* Generate */}
                    <button
                      type="button"
                      onClick={generateQuiz}
                      disabled={generating}
                      style={{
                        padding: '12px 20px',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: generating ? 'not-allowed' : 'pointer',
                        fontWeight: '600'
                      }}
                    >
                      {generating
                        ? ' Generating Quiz...'
                        : ' Generate Quiz'}
                    </button>
                  </div>
                  <label style={lbl}>Quiz Title *</label>
                  <input value={form.title} onChange={e => handleField('title', e.target.value)}
                    placeholder="e.g. React Fundamentals Quiz" required style={inp} />
                </div>
                <div>
                  <label style={lbl}>Linked Material (optional)</label>
                  <select value={form.materialId} onChange={e => handleField('materialId', e.target.value)} style={inp}>
                    <option value="">— No material —</option>
                    {materials.map(m => <option key={m._id} value={m._id}>{m.title}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}>Category *</label>
                  <select value={form.category} onChange={e => handleField('category', e.target.value)} style={inp}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}>Difficulty</label>
                  <select value={form.difficulty} onChange={e => handleField('difficulty', e.target.value)} style={inp}>
                    {DIFFICULTIES.map(d => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}>Time Limit (minutes, 0 = no limit)</label>
                  <input type="number" min="0" max="120" value={form.timeLimit}
                    onChange={e => handleField('timeLimit', Number(e.target.value))} style={inp} />
                </div>
                <div style={{ gridColumn: '1/-1' }}>
                  <label style={lbl}>Description</label>
                  <textarea value={form.description} onChange={e => handleField('description', e.target.value)}
                    rows={2} style={{ ...inp, resize: 'vertical', fontFamily: 'inherit' }} />
                </div>
              </div>

              {/* Questions */}
              <div style={{ borderTop: '2px solid #e8eaf0', paddingTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontWeight: '800', fontSize: '16px', color: '#1a1a2e', margin: 0 }}>
                    Questions ({form.questions.length})
                  </h3>
                  <button type="button" onClick={addQuestion}
                    style={{ background: '#f0f0ff', color: '#667eea', border: '1px solid #667eea', padding: '6px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '13px' }}>
                    + Add Question
                  </button>
                </div>

                {form.questions.map((q, qi) => (
                  <div key={qi} style={{ background: '#f8f9ff', borderRadius: '12px', padding: '18px', marginBottom: '16px', border: '1px solid #e8eaf0' }}>
                    {/* Question header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ fontWeight: '800', color: '#667eea', fontSize: '14px' }}>Q{qi + 1}</span>
                      {form.questions.length > 1 && (
                        <button type="button" onClick={() => removeQuestion(qi)}
                          style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '3px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                          Remove
                        </button>
                      )}
                    </div>

                    {/* Question text */}
                    <label style={lbl}>Question *</label>
                    <textarea value={q.question} onChange={e => setQField(qi, 'question', e.target.value)}
                      placeholder="Enter your question here..." rows={2}
                      style={{ ...inp, resize: 'vertical', fontFamily: 'inherit', marginBottom: '12px' }} />

                    {/* Options */}
                    <label style={lbl}>Answer Options * <span style={{ color: '#999', fontWeight: '400' }}>(select the correct one)</span></label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                      {q.options.map((opt, oi) => (
                        <div key={oi} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          {/* Correct answer radio */}
                          <input type="radio" name={`correct-${qi}`} checked={q.correctAnswer === oi}
                            onChange={() => setQField(qi, 'correctAnswer', oi)}
                            style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#28a745', flexShrink: 0 }} />
                          <input value={opt.text} onChange={e => setOptionText(qi, oi, e.target.value)}
                            placeholder={`Option ${oi + 1}`}
                            style={{
                              ...inp, flex: 1, padding: '8px 12px', fontSize: '13px',
                              borderColor: q.correctAnswer === oi ? '#28a745' : '#e1e4e8',
                              background: q.correctAnswer === oi ? '#f1fff4' : 'white'
                            }} />
                          {q.options.length > 2 && (
                            <button type="button" onClick={() => removeOption(qi, oi)}
                              style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', flexShrink: 0 }}>×</button>
                          )}
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ fontSize: '11px', color: '#28a745', fontWeight: '700' }}>
                        ✅ Correct: Option {q.correctAnswer + 1}
                      </span>
                      {q.options.length < 6 && (
                        <button type="button" onClick={() => addOption(qi)}
                          style={{ background: 'none', border: '1px dashed #c5cae9', color: '#667eea', padding: '4px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                          + Add Option
                        </button>
                      )}
                    </div>

                    {/* Explanation */}
                    <label style={lbl}>Explanation <span style={{ color: '#999', fontWeight: '400' }}>(shown after submit)</span></label>
                    <textarea value={q.explanation} onChange={e => setQField(qi, 'explanation', e.target.value)}
                      placeholder="Why is this the correct answer?" rows={2}
                      style={{ ...inp, resize: 'vertical', fontFamily: 'inherit' }} />
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                <button type="button" onClick={closeForm}
                  style={{ flex: 1, padding: '12px', background: '#f5f5f5', color: '#333', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  style={{ flex: 2, padding: '12px', background: saving ? '#ccc' : 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white', border: 'none', borderRadius: '8px', cursor: saving ? 'not-allowed' : 'pointer', fontWeight: '700', fontSize: '14px' }}>
                  {saving ? 'Saving...' : editId ? 'Update Quiz' : 'Create Quiz'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete confirm ── */}
      {deleteId && (
        <div style={overlayStyle}>
          <div style={{ ...modalBox, maxWidth: '360px', textAlign: 'center' }}>
            <div style={{ fontSize: '44px', marginBottom: '14px' }}>🗑️</div>
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#1a1a2e', marginBottom: '10px' }}>Delete Quiz?</h3>
            <p style={{ color: '#555', fontSize: '14px', marginBottom: '24px' }}>This will permanently remove the quiz and all its questions.</p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => setDeleteId(null)} style={{ flex: 1, padding: '12px', background: '#f5f5f5', color: '#333', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>Cancel</button>
              <button onClick={handleDelete} style={{ flex: 1, padding: '12px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Helpers ── */
const deepClone = o => JSON.parse(JSON.stringify(o));
const alert = c => ({ background: c === 'red' ? '#ffebee' : '#e8f5e9', color: c === 'red' ? '#c62828' : '#1b5e20', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', fontWeight: '600' });
const lbl = { display: 'block', fontWeight: '600', fontSize: '13px', color: '#333', marginBottom: '6px' };
const inp = { width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', background: 'white' };
const btnPrimary = { background: 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white', border: 'none', padding: '9px 22px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '13px' };
const btnSmall = { border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' };
const overlayStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '16px' };
const modalBox = { background: 'white', borderRadius: '16px', padding: '28px', width: '100%', boxShadow: '0 25px 60px rgba(0,0,0,0.25)', maxHeight: '92vh', overflowY: 'auto' };
const closeBtn = { background: '#f0f0f0', border: 'none', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '18px', color: '#666' };

export default ManageQuizzes;
