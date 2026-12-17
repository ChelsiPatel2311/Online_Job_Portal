import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';

/* ── Resolve any pdfUrl (relative path or full URL) to a viewable URL ──────── */
const getFullUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  const base = process.env.REACT_APP_API_BASE_URL
    ? process.env.REACT_APP_API_BASE_URL.replace('/api', '')
    : 'http://localhost:5000';
  return `${base}${url}`;
};

/* ── Is this URL a PDF we can display inline? ──────────────────────────────── */
const isPDF = (url) => {
  if (!url) return false;
  const clean = url.split('?')[0].toLowerCase();
  return clean.endsWith('.pdf') || clean.includes('/uploads/materials/');
};

/* ── Constants ──────────────────────────────────────────────────────────────── */
const CATEGORY_COLORS = {
  'Web Development': '#667eea', 'Backend':          '#764ba2',
  'DSA':             '#ff6b6b', 'Interview':         '#28a745',
  'Database':        '#ffc107', 'DevOps':            '#17a2b8',
  'Mobile':          '#e91e63', 'Machine Learning':  '#9c27b0',
  'Design':          '#ff5722', 'Other':             '#607d8b',
};

const DIFF_CFG = {
  beginner:     { label: 'Beginner',     color: '#28a745', bg: '#e8f5e9' },
  intermediate: { label: 'Intermediate', color: '#ffc107', bg: '#fff8e1' },
  advanced:     { label: 'Advanced',     color: '#ff6b6b', bg: '#ffebee' },
};

const LINK_ICONS = { video: '🎬', pdf: '📄', article: '📝', site: '🔗', other: '📌' };

const getYouTubeId = (url) => {
  if (!url) return null;
  const patterns = [
    /youtu\.be\/([^?&\s]+)/,
    /youtube\.com\/watch\?v=([^&\s]+)/,
    /youtube\.com\/embed\/([^?&\s]+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
};

/* ══════════════════════════ PDF Viewer Modal ════════════════════════════════ */
const PdfViewerModal = ({ url, title, onClose }) => {
  const fullUrl  = getFullUrl(url);
  const fileName = url.split('/').pop();

  /* Close on Escape */
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 9999, padding: '16px',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'white', borderRadius: '16px', overflow: 'hidden',
          width: '100%', maxWidth: '960px', height: '92vh',
          display: 'flex', flexDirection: 'column',
          boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
        }}
      >
        {/* Modal header */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '12px',
          padding: '14px 20px',
          background: 'linear-gradient(135deg,#667eea,#764ba2)',
          flexShrink: 0,
        }}>
          <span style={{ fontSize: '20px' }}>📄</span>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div style={{ color: 'white', fontWeight: '800', fontSize: '15px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {title}
            </div>
            <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '11px', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {fileName}
            </div>
          </div>
          {/* Action buttons */}
          <a
            href={fullUrl}
            download
            style={{
              background: 'rgba(255,255,255,0.2)', color: 'white',
              padding: '7px 14px', borderRadius: '8px',
              textDecoration: 'none', fontWeight: '700', fontSize: '12px',
              display: 'flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap',
            }}
            onClick={e => e.stopPropagation()}
          >
            ⬇ Download
          </a>
          <a
            href={fullUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: 'rgba(255,255,255,0.2)', color: 'white',
              padding: '7px 14px', borderRadius: '8px',
              textDecoration: 'none', fontWeight: '700', fontSize: '12px',
              display: 'flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap',
            }}
            onClick={e => e.stopPropagation()}
          >
            ↗ Open Tab
          </a>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white',
              width: '34px', height: '34px', borderRadius: '8px', cursor: 'pointer',
              fontSize: '18px', fontWeight: '700', display: 'flex',
              alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}
          >
            ×
          </button>
        </div>

        {/* PDF iframe */}
        <div style={{ flex: 1, position: 'relative', background: '#525659' }}>
          <iframe
            src={`${fullUrl}#toolbar=1&navpanes=1&scrollbar=1`}
            title={title}
            style={{ width: '100%', height: '100%', border: 'none' }}
          />
          {/* Fallback message rendered behind the iframe — shows if browser blocks it */}
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', zIndex: -1,
            background: '#f8f9ff', gap: '16px', padding: '24px', textAlign: 'center',
          }}>
            <div style={{ fontSize: '48px' }}>📄</div>
            <p style={{ color: '#333', fontWeight: '700', fontSize: '16px', margin: 0 }}>
              PDF preview not supported in this browser.
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <a href={fullUrl} download
                style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white', padding: '10px 24px', borderRadius: '8px', textDecoration: 'none', fontWeight: '700', fontSize: '14px' }}>
                ⬇ Download PDF
              </a>
              <a href={fullUrl} target="_blank" rel="noopener noreferrer"
                style={{ background: 'white', color: '#667eea', border: '2px solid #667eea', padding: '10px 24px', borderRadius: '8px', textDecoration: 'none', fontWeight: '700', fontSize: '14px' }}>
                ↗ Open in New Tab
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ══════════════════════════ Material Card ═══════════════════════════════════ */
const MaterialCard = ({ material, quizzes, onTakeQuiz, onOpenPdf }) => {
  const [expanded, setExpanded] = useState(false);
  const color = CATEGORY_COLORS[material.category] || '#667eea';
  const diff  = DIFF_CFG[material.difficulty]      || DIFF_CFG.beginner;

  /* Build ordered links list: video first, then site, pdf, then resourceLinks */
  const rawPdfUrl = material.pdfUrl ? getFullUrl(material.pdfUrl) : '';
  const links = [
    ...(material.videoUrl ? [{ label: 'Video Tutorial', url: material.videoUrl,  type: 'video' }] : []),
    ...(material.siteUrl  ? [{ label: 'Official Site',  url: material.siteUrl,   type: 'site'  }] : []),
    ...(rawPdfUrl         ? [{ label: 'Open PDF',       url: rawPdfUrl,          type: 'pdf', isUploadedPdf: isPDF(material.pdfUrl) }] : []),
    ...(material.resourceLinks || []).map(rl => ({ ...rl, url: rl.url })),
  ];

  const videoLink     = links.find(l => l.type === 'video' || getYouTubeId(l.url));
  const ytId          = videoLink ? getYouTubeId(videoLink.url) : null;
  const nonVideoLinks = links.filter(l => l !== videoLink || !ytId);

  /* The primary action button — PDF viewer if uploaded, otherwise first link */
  const primaryPdfLink = links.find(l => l.type === 'pdf');


  return (
    <div style={{
      background: 'white', borderRadius: '14px', overflow: 'hidden',
      boxShadow: '0 4px 16px rgba(0,0,0,0.07)', border: '1px solid #e8eaf0',
      display: 'flex', flexDirection: 'column', transition: 'transform 0.2s, box-shadow 0.2s',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.12)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)';    e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.07)'; }}
    >
      {/* Coloured header */}
      <div style={{ background: `linear-gradient(135deg,${color},${color}cc)`, padding: '14px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ background: 'rgba(255,255,255,0.25)', color: 'white', padding: '3px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '700' }}>
            {material.category}
          </span>
          <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
            <span style={{ background: diff.bg, color: diff.color, padding: '3px 9px', borderRadius: '10px', fontSize: '11px', fontWeight: '700' }}>
              {diff.label}
            </span>
            {quizzes.length > 0 && (
              <span style={{ background: 'rgba(255,255,255,0.9)', color: '#6c3483', padding: '3px 9px', borderRadius: '10px', fontSize: '11px', fontWeight: '800' }}>
                📝 {quizzes.length} Quiz{quizzes.length > 1 ? 'zes' : ''}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Card body */}
      <div style={{ padding: '18px', flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#1a1a2e', lineHeight: '1.4', margin: 0 }}>
          {material.title}
        </h3>

        <p style={{
          color: '#666', fontSize: '13px', lineHeight: '1.6', margin: 0, flex: 1,
          display: '-webkit-box',
          WebkitLineClamp: expanded ? 'unset' : 2,
          WebkitBoxOrient: 'vertical',
          overflow: expanded ? 'visible' : 'hidden',
        }}>
          {material.description}
        </p>

        {/* Tags */}
        {(material.tags || []).length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {material.tags.slice(0, 4).map((t, i) => (
              <span key={i} style={{ background: '#f0f0ff', color: '#667eea', padding: '2px 8px', borderRadius: '8px', fontSize: '11px', fontWeight: '500' }}>
                #{t}
              </span>
            ))}
          </div>
        )}

        {/* ── Expanded: YouTube embed ── */}
        {expanded && ytId && (
          <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, borderRadius: '10px', overflow: 'hidden' }}>
            <iframe
              src={`https://www.youtube.com/embed/${ytId}?rel=0`}
              title={material.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
            />
          </div>
        )}

        {/* ── Expanded: resource links list ── */}
        {expanded && nonVideoLinks.length > 0 && (
          <div style={{ background: '#f8f9ff', borderRadius: '10px', padding: '12px 14px', border: '1px solid #e8eaf0' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#555', marginBottom: '8px' }}>📎 Resources</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {nonVideoLinks.map((lnk, i) => {
                const isViewablePdf = lnk.type === 'pdf' && isPDF(lnk.url);
                return (
                  <a
                    key={i}
                    href={getFullUrl(lnk.url)}
                    target={isViewablePdf ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    onClick={(e) => { if (isViewablePdf) { e.preventDefault(); onOpenPdf(getFullUrl(lnk.url), lnk.label || material.title); } }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '8px',
                      padding: '8px 12px', background: isViewablePdf ? '#fff8e1' : 'white',
                      borderRadius: '8px', border: `1px solid ${isViewablePdf ? '#ffcc02' : '#e8eaf0'}`,
                      textDecoration: 'none', color: '#1a1a2e', fontSize: '13px', fontWeight: '600',
                      cursor: 'pointer', transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = isViewablePdf ? '#fff3cd' : '#f0f0ff'}
                    onMouseLeave={e => e.currentTarget.style.background = isViewablePdf ? '#fff8e1' : 'white'}
                  >
                    <span style={{ fontSize: '16px', flexShrink: 0 }}>{LINK_ICONS[lnk.type] || '📌'}</span>
                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{lnk.label}</span>
                    <span style={{ fontSize: '11px', color: isViewablePdf ? '#e65100' : '#667eea', fontWeight: '700', flexShrink: 0 }}>
                      {isViewablePdf ? '👁 View' : '↗'}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Expanded: quizzes ── */}
        {expanded && quizzes.length > 0 && (
          <div style={{ background: 'linear-gradient(135deg,#f3e5f5,#e8eaf6)', borderRadius: '10px', padding: '12px 14px', border: '1px solid #ce93d8' }}>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#6c3483', marginBottom: '10px' }}>
              📝 Quizzes ({quizzes.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {quizzes.map(q => (
                <div key={q._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', borderRadius: '8px', padding: '10px 14px', border: '1px solid #e1bee7' }}>
                  <div>
                    <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '13px' }}>{q.title}</div>
                    <div style={{ fontSize: '11px', color: '#888', marginTop: '2px' }}>
                      {q.questions?.length || 0} questions · {q.timeLimit ? `${q.timeLimit} min` : 'No limit'} · {q.difficulty}
                    </div>
                  </div>
                  <button onClick={() => onTakeQuiz(q._id)}
                    style={{ background: 'linear-gradient(135deg,#8e24aa,#6c3483)', color: 'white', border: 'none', padding: '7px 14px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '12px', whiteSpace: 'nowrap' }}>
                    Take Quiz →
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Footer action row ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '11px', color: '#bbb' }}>👁 {(material.viewCount || 0).toLocaleString()} views</span>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {/* PDF view button — most prominent when PDF exists */}
            {!expanded && primaryPdfLink && isPDF(primaryPdfLink.url) && (
              <button
                onClick={() => onOpenPdf(getFullUrl(primaryPdfLink.url), material.title)}
                style={{
                  background: 'linear-gradient(135deg,#ff6f00,#f9a825)',
                  color: 'white', border: 'none', padding: '7px 14px',
                  borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '12px',
                  display: 'flex', alignItems: 'center', gap: '5px',
                }}
              >
                📄 View PDF
              </button>
            )}

            {/* First non-PDF link quick access */}
            {!expanded && (() => {
              const firstLink = links.find(l => !(l.type === 'pdf' && isPDF(l.url)));
              if (!firstLink) return null;
              return (
                <a
                  href={firstLink.url} target="_blank" rel="noopener noreferrer"
                  style={{
                    background: `linear-gradient(135deg,${color},${color}cc)`,
                    color: 'white', border: 'none', padding: '7px 13px',
                    borderRadius: '8px', cursor: 'pointer', fontWeight: '700',
                    fontSize: '12px', textDecoration: 'none',
                    display: 'flex', alignItems: 'center', gap: '4px',
                  }}
                >
                  {LINK_ICONS[firstLink.type] || '📌'} {firstLink.label}
                </a>
              );
            })()}

            {/* Quick quiz button */}
            {quizzes.length > 0 && !expanded && (
              <button onClick={() => onTakeQuiz(quizzes[0]._id)}
                style={{ background: 'linear-gradient(135deg,#8e24aa,#6c3483)', color: 'white', border: 'none', padding: '7px 13px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '12px' }}>
                📝 Quiz
              </button>
            )}

            {/* Expand toggle */}
            <button
              onClick={() => setExpanded(v => !v)}
              style={{ background: '#f0f0ff', color: '#667eea', border: '1px solid #c5cae9', padding: '7px 12px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '12px' }}
            >
              {expanded ? '▲ Less' : `▼ More${links.length > 0 ? ` (${links.length})` : ''}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ══════════════════════════ Main LearningSection ════════════════════════════ */
const LearningSection = () => {
  const navigate = useNavigate();
  const [materials,   setMaterials]   = useState([]);
  const [filtered,    setFiltered]    = useState([]);
  const [quizzesMap,  setQuizzesMap]  = useState({});
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [selCategory, setSelCategory] = useState('');
  const [selDiff,     setSelDiff]     = useState('');
  const [activeTab,   setActiveTab]   = useState('all');
  const [pdfViewer,   setPdfViewer]   = useState(null); // { url, title }

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [matRes, quizRes] = await Promise.all([
        axiosInstance.get('/learning?limit=200'),
        axiosInstance.get('/quizzes'),
      ]);
      const mats = matRes.data?.data?.materials || matRes.data?.data || [];
      setMaterials(mats);

      const qArr = quizRes.data?.data || [];
      const map  = {};
      qArr.forEach(q => {
        const mid = q.materialId?._id || q.materialId;
        if (mid) map[mid] = [...(map[mid] || []), q];
      });
      setQuizzesMap(map);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  const applyFilters = useCallback(() => {
    let r = [...materials];
    if (activeTab === 'interview') r = r.filter(m => ['Interview', 'DSA'].includes(m.category));
    if (selCategory) r = r.filter(m => m.category  === selCategory);
    if (selDiff)     r = r.filter(m => m.difficulty === selDiff);
    if (search) {
      const q = search.toLowerCase();
      r = r.filter(m =>
        m.title.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        (m.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }
    setFiltered(r);
  }, [materials, activeTab, selCategory, selDiff, search]);

  useEffect(() => { applyFilters(); }, [applyFilters]);

  const categories   = [...new Set(materials.map(m => m.category))].sort();
  const totalQuizzes = Object.values(quizzesMap).reduce((s, a) => s + a.length, 0);

  const handleTakeQuiz = (quizId) => navigate(`/quiz/${quizId}`);
  const handleOpenPdf  = (url, title) => setPdfViewer({ url, title });
  const handleClosePdf = () => setPdfViewer(null);

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '60px', color: '#999' }}>
      <div style={{ fontSize: '36px', marginBottom: '12px' }}>⏳</div>
      <p>Loading learning materials…</p>
    </div>
  );

  return (
    <div>
      {/* PDF Viewer Modal */}
      {pdfViewer && (
        <PdfViewerModal
          url={pdfViewer.url}
          title={pdfViewer.title}
          onClose={handleClosePdf}
        />
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1a1a2e', margin: '0 0 4px' }}>
            📚 Learning Materials
          </h1>
          <p style={{ color: '#666', fontSize: '13px', margin: 0 }}>
            {materials.length} materials · {totalQuizzes} quizzes available
          </p>
        </div>
        <button
          onClick={() => navigate('/learning-materials')}
          style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white', border: 'none', padding: '9px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '13px' }}
        >
          Open Full Library ↗
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'Total Materials', value: materials.length,   color: '#667eea' },
          { label: 'Quizzes',         value: totalQuizzes,        color: '#8e24aa' },
          { label: 'Categories',      value: categories.length,   color: '#28a745' },
          { label: 'Interview Prep',  value: materials.filter(m => ['Interview','DSA'].includes(m.category)).length, color: '#ff6b6b' },
        ].map((s, i) => (
          <div key={i} style={{ background: `${s.color}12`, border: `1px solid ${s.color}30`, borderRadius: '10px', padding: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '22px', fontWeight: '800', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '11px', color: '#666', fontWeight: '600', marginTop: '2px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', borderBottom: '2px solid #e8eaf0', marginBottom: '18px' }}>
        {[
          { id: 'all',       label: '📚 All Materials' },
          { id: 'interview', label: '🎯 Interview Prep' },
        ].map(tab => (
          <button key={tab.id} onClick={() => { setActiveTab(tab.id); setSelCategory(''); }}
            style={{
              padding: '9px 18px', border: 'none', background: 'none', cursor: 'pointer',
              fontWeight: activeTab === tab.id ? '800' : '500', fontSize: '13px',
              color: activeTab === tab.id ? '#667eea' : '#666',
              borderBottom: activeTab === tab.id ? '3px solid #667eea' : '3px solid transparent',
              marginBottom: '-2px', transition: 'all 0.15s',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px', alignItems: 'center' }}>
        {/* Search */}
        <div style={{ display: 'flex', background: 'white', border: '2px solid #e1e4e8', borderRadius: '10px', alignItems: 'center', padding: '0 4px', flex: '1', minWidth: '180px' }}>
          <span style={{ padding: '0 10px', color: '#aaa' }}>🔍</span>
          <input
            type="text" placeholder="Search materials, tags…" value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, border: 'none', outline: 'none', padding: '8px 4px', fontSize: '13px', background: 'transparent' }}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: '17px', padding: '0 8px' }}>×</button>
          )}
        </div>

        {/* Category chips */}
        <button onClick={() => setSelCategory('')}
          style={{ padding: '6px 14px', borderRadius: '16px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', border: `2px solid ${!selCategory ? '#667eea' : '#e1e4e8'}`, background: !selCategory ? 'linear-gradient(135deg,#667eea,#764ba2)' : 'white', color: !selCategory ? 'white' : '#666' }}>
          All
        </button>
        {(activeTab === 'interview'
          ? categories.filter(c => ['Interview', 'DSA'].includes(c))
          : categories
        ).map(cat => {
          const active = selCategory === cat;
          const clr    = CATEGORY_COLORS[cat] || '#667eea';
          return (
            <button key={cat} onClick={() => setSelCategory(active ? '' : cat)}
              style={{ padding: '6px 14px', borderRadius: '16px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', border: `2px solid ${active ? clr : '#e1e4e8'}`, background: active ? clr : 'white', color: active ? 'white' : '#666', transition: 'all 0.15s' }}>
              {cat}
            </button>
          );
        })}

        {/* Difficulty */}
        <select value={selDiff} onChange={e => setSelDiff(e.target.value)}
          style={{ border: '2px solid #e1e4e8', borderRadius: '10px', padding: '7px 12px', fontSize: '12px', outline: 'none', background: 'white', fontWeight: '600', cursor: 'pointer' }}>
          <option value="">All Levels</option>
          <option value="beginner">🟢 Beginner</option>
          <option value="intermediate">🟡 Intermediate</option>
          <option value="advanced">🔴 Advanced</option>
        </select>

        {/* Clear */}
        {(selCategory || selDiff || search) && (
          <button onClick={() => { setSearch(''); setSelCategory(''); setSelDiff(''); }}
            style={{ background: '#ffebee', color: '#c62828', border: '1px solid #ef9a9a', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '700' }}>
            ✕ Clear
          </button>
        )}
      </div>

      {/* Count */}
      <p style={{ color: '#888', fontSize: '13px', marginBottom: '16px' }}>
        Showing <strong style={{ color: '#1a1a2e' }}>{filtered.length}</strong> material{filtered.length !== 1 ? 's' : ''}
      </p>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '14px', border: '1px dashed #e1e4e8', color: '#999' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>🔍</div>
          <p style={{ fontWeight: '700', fontSize: '16px', color: '#1a1a2e', marginBottom: '6px' }}>No materials found</p>
          <p style={{ fontSize: '13px', marginBottom: '16px' }}>
            {materials.length === 0
              ? 'No learning materials have been added by the admin yet.'
              : 'Try clearing your filters.'}
          </p>
          {(selCategory || selDiff || search) && (
            <button onClick={() => { setSearch(''); setSelCategory(''); setSelDiff(''); }}
              style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white', border: 'none', padding: '9px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>
              Clear Filters
            </button>
          )}
        </div>
      )}

      {/* Grid */}
      {filtered.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '20px' }}>
          {filtered.map(m => (
            <MaterialCard
              key={m._id}
              material={m}
              quizzes={quizzesMap[m._id] || []}
              onTakeQuiz={handleTakeQuiz}
              onOpenPdf={handleOpenPdf}
            />
          ))}
        </div>
      )}

      {/* Footer CTA */}
      {filtered.length > 0 && (
        <div style={{ textAlign: 'center', marginTop: '28px' }}>
          <button
            onClick={() => navigate('/learning-materials')}
            style={{ background: 'none', border: '2px solid #667eea', color: '#667eea', padding: '10px 28px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' }}
          >
            Open Full Library with Video Embeds ↗
          </button>
        </div>
      )}
    </div>
  );
};

export default LearningSection;
