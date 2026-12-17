import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import axiosInstance from '../utils/axiosInstance';

/* ── Constants ──────────────────────────────────────────────────────────────── */
const CATEGORY_COLORS = {
  'Web Development':  '#667eea', 'Backend':          '#764ba2',
  'DSA':              '#ff6b6b', 'Interview':         '#28a745',
  'Database':         '#ffc107', 'DevOps':            '#17a2b8',
  'Mobile':           '#e91e63', 'Machine Learning':  '#9c27b0',
  'Design':           '#ff5722', 'Other':             '#607d8b',
};
const DIFFICULTY_CFG = {
  beginner:     { label:'Beginner',     color:'#28a745', bg:'#e8f5e9' },
  intermediate: { label:'Intermediate', color:'#ffc107', bg:'#fff8e1' },
  advanced:     { label:'Advanced',     color:'#ff6b6b', bg:'#ffebee' },
};
const LINK_ICONS = { video:'🎬', pdf:'📄', article:'📝', site:'🔗', other:'📌' };
const INTERVIEW_PREP_CATS = ['Interview', 'DSA'];

/* Curated default resources keyed by material title — shown when admin hasn't added any yet */
const CURATED = {
  'React.js Complete Guide':          [{ label:'Official Docs',          url:'https://react.dev',                                                   type:'site'  }, { label:'Full Course – freeCodeCamp', url:'https://www.youtube.com/watch?v=bMknfKXIFA8', type:'video' }],
  'Node.js & Express Tutorial':       [{ label:'Node.js Docs',            url:'https://nodejs.org/en/docs',                                           type:'site'  }, { label:'Express Crash Course',       url:'https://www.youtube.com/watch?v=SccSCuHhOw0', type:'video' }],
  'Data Structures & Algorithms':     [{ label:'Visualgo (Visualize)',    url:'https://visualgo.net',                                                 type:'site'  }, { label:'Abdul Bari – DSA Playlist',  url:'https://www.youtube.com/watch?v=0IAPZzGSbME', type:'video' }],
  'Interview Preparation Guide':      [{ label:'GeeksForGeeks Interview', url:'https://www.geeksforgeeks.org/company-preparation',                     type:'site'  }, { label:'Top Interview Questions',    url:'https://www.youtube.com/watch?v=1qw5ITr3k9E', type:'video' }],
  'MongoDB Complete Course':          [{ label:'MongoDB Docs',            url:'https://www.mongodb.com/docs',                                         type:'site'  }, { label:'MongoDB Crash Course',       url:'https://www.youtube.com/watch?v=-56x56UppqQ', type:'video' }],
  'Docker & Kubernetes Basics':       [{ label:'Docker Docs',             url:'https://docs.docker.com',                                              type:'site'  }, { label:'Docker Tutorial',            url:'https://www.youtube.com/watch?v=3c-iBn73dDE', type:'video' }],
  'Python for Data Science':          [{ label:'Python Docs',             url:'https://docs.python.org/3',                                            type:'site'  }, { label:'Python for Beginners',       url:'https://www.youtube.com/watch?v=rfscVS0vtbw', type:'video' }],
  'System Design Fundamentals':       [{ label:'System Design Primer',    url:'https://github.com/donnemartin/system-design-primer',                   type:'site'  }, { label:'System Design Playlist',     url:'https://www.youtube.com/watch?v=UzLMhqg3_Wc', type:'video' }],
  'Java Programming Basics':          [{ label:'Java Docs',               url:'https://docs.oracle.com/en/java',                                      type:'site'  }, { label:'Java Full Course',           url:'https://www.youtube.com/watch?v=eIrMbAQSU34', type:'video' }],
  'SQL & Database Design':            [{ label:'W3Schools SQL',           url:'https://www.w3schools.com/sql',                                        type:'site'  }, { label:'SQL Full Course',            url:'https://www.youtube.com/watch?v=HXV3zeQKqGY', type:'video' }],
  'Git & GitHub for Beginners':       [{ label:'Git Docs',                url:'https://git-scm.com/doc',                                              type:'site'  }, { label:'Git & GitHub Crash Course',  url:'https://www.youtube.com/watch?v=RGOj5yH7evk', type:'video' }],
  'CSS & Responsive Design':          [{ label:'MDN CSS',                 url:'https://developer.mozilla.org/en-US/docs/Web/CSS',                      type:'site'  }, { label:'CSS Crash Course',           url:'https://www.youtube.com/watch?v=yfoY53QXEnI', type:'video' }],
  'Top 100 Coding Interview Questions':[{ label:'LeetCode Top 100',        url:'https://leetcode.com/problemset/all/?listId=wpwgkgt',                   type:'site'  }, { label:'Top 100 Questions Video',    url:'https://www.youtube.com/watch?v=oBt53YbR9Kk', type:'video' }],
  'Behavioural Interview Masterclass':[{ label:'STAR Method Guide',       url:'https://www.themuse.com/advice/star-interview-method',                  type:'article'}, { label:'Behavioural Interview Tips', url:'https://www.youtube.com/watch?v=8HWBh-pHlCE', type:'video' }],
};

/* Sample fallback when DB is empty */
const SAMPLE_MATERIALS = [
  { _id:'s1',  title:'React.js Complete Guide',           category:'Web Development',  difficulty:'intermediate', contentType:'video',   tags:['react','hooks'],           description:'Comprehensive guide covering React hooks, context, and advanced patterns.', viewCount:0 },
  { _id:'s2',  title:'Node.js & Express Tutorial',        category:'Backend',          difficulty:'beginner',     contentType:'video',   tags:['nodejs','express'],        description:'Build RESTful APIs with Node.js and Express, including auth and DB.', viewCount:0 },
  { _id:'s3',  title:'Data Structures & Algorithms',      category:'DSA',              difficulty:'intermediate', contentType:'video',   tags:['arrays','trees','dp'],     description:'Master DSA for technical interviews at top tech companies.', viewCount:0 },
  { _id:'s4',  title:'Interview Preparation Guide',       category:'Interview',        difficulty:'beginner',     contentType:'article', tags:['hr','behavioral'],         description:'Comprehensive interview prep covering HR questions and coding challenges.', viewCount:0 },
  { _id:'s5',  title:'MongoDB Complete Course',           category:'Database',         difficulty:'beginner',     contentType:'video',   tags:['mongodb','nosql'],         description:'Learn MongoDB from basics to advanced aggregation and indexing.', viewCount:0 },
  { _id:'s6',  title:'Docker & Kubernetes Basics',        category:'DevOps',           difficulty:'intermediate', contentType:'video',   tags:['docker','kubernetes'],     description:'Containerisation with Docker and orchestration with Kubernetes.', viewCount:0 },
  { _id:'s7',  title:'Python for Data Science',           category:'Machine Learning', difficulty:'beginner',     contentType:'video',   tags:['python','pandas','numpy'], description:'Python with NumPy, Pandas and Matplotlib for data analysis.', viewCount:0 },
  { _id:'s8',  title:'System Design Fundamentals',        category:'Interview',        difficulty:'advanced',     contentType:'article', tags:['system design'],           description:'Design scalable systems for senior engineering interviews.', viewCount:0 },
  { _id:'s9',  title:'Java Programming Basics',           category:'Backend',          difficulty:'beginner',     contentType:'video',   tags:['java','oop'],              description:'Core Java: OOP, collections, multithreading.', viewCount:0 },
  { _id:'s10', title:'SQL & Database Design',             category:'Database',         difficulty:'beginner',     contentType:'video',   tags:['sql','joins'],             description:'SQL queries, joins, normalisation and database design.', viewCount:0 },
  { _id:'s11', title:'Git & GitHub for Beginners',        category:'DevOps',           difficulty:'beginner',     contentType:'video',   tags:['git','github'],            description:'Version control with Git: branching, merging, pull requests.', viewCount:0 },
  { _id:'s12', title:'CSS & Responsive Design',           category:'Web Development',  difficulty:'beginner',     contentType:'video',   tags:['css','flexbox','grid'],    description:'CSS flexbox, grid, animations and responsive design.', viewCount:0 },
  { _id:'s13', title:'Top 100 Coding Interview Questions',category:'Interview',        difficulty:'intermediate', contentType:'article', tags:['leetcode','coding'],       description:'Most-asked coding questions in technical interviews.', viewCount:0 },
  { _id:'s14', title:'Behavioural Interview Masterclass', category:'Interview',        difficulty:'beginner',     contentType:'article', tags:['star','hr round'],         description:'STAR method, common HR questions and confident presentation.', viewCount:0 },
];

/* ── YouTube embed helper ──────────────────────────────────────────────────── */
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

/* ────────────────────────────────── MAIN PAGE ──────────────────────────────── */
const LearningMaterialPage = () => {
  const navigate = useNavigate();
  const [materials,        setMaterials]        = useState([]);
  const [filtered,         setFiltered]         = useState([]);
  const [loading,          setLoading]          = useState(true);
  const [activeTab,        setActiveTab]        = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDiff,     setSelectedDiff]     = useState('');
  const [searchQuery,      setSearchQuery]      = useState('');
  const [quizzesMap,       setQuizzesMap]       = useState({});   // materialId → [quiz]
  const [expandedId,       setExpandedId]       = useState(null); // card expanded state
  const [viewedIds,        setViewedIds]        = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('lm_viewed') || '[]')); }
    catch { return new Set(); }
  });

  useEffect(() => { fetchMaterials(); fetchQuizzes(); }, []);

  const applyFilters = useCallback(() => {
    let r = [...materials];
    if (activeTab === 'interview-prep') r = r.filter(m => INTERVIEW_PREP_CATS.includes(m.category));
    if (selectedCategory) r = r.filter(m => m.category  === selectedCategory);
    if (selectedDiff)     r = r.filter(m => m.difficulty === selectedDiff);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      r = r.filter(m =>
        m.title.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        (m.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }
    setFiltered(r);
  }, [materials, activeTab, selectedCategory, selectedDiff, searchQuery]);

  useEffect(() => { applyFilters(); }, [applyFilters]);

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const res  = await axiosInstance.get('/learning?limit=200');
      const data = res.data?.data?.materials || res.data?.data || [];
      setMaterials(data.length > 0 ? data : SAMPLE_MATERIALS);
    } catch { setMaterials(SAMPLE_MATERIALS); }
    finally  { setLoading(false); }
  };

  const fetchQuizzes = async () => {
    try {
      const res = await axiosInstance.get('/quizzes');
      const arr = res.data?.data || [];
      const map = {};
      arr.forEach(q => {
        const mid = q.materialId?._id || q.materialId;
        if (mid) { map[mid] = map[mid] ? [...map[mid], q] : [q]; }
      });
      setQuizzesMap(map);
    } catch { /* quizzes optional */ }
  };

  const handleAccess = async (material, url) => {
    const raw    = url || material.pdfUrl || '#';
    // Resolve relative backend paths (e.g. /uploads/materials/file.pdf) to full URL
    const target = raw === '#' ? '#' : (raw.startsWith('http') ? raw : `http://localhost:5000${raw}`);
    if (target !== '#') window.open(target, '_blank', 'noopener,noreferrer');
    // Track view once per session
    if (!viewedIds.has(material._id) && !material._id.startsWith('s')) {
      try {
        await axiosInstance.post(`/learning/${material._id}/view`);
        const next = new Set(viewedIds);
        next.add(material._id);
        setViewedIds(next);
        localStorage.setItem('lm_viewed', JSON.stringify([...next]));
        setMaterials(prev => prev.map(m =>
          m._id === material._id ? { ...m, viewCount: (m.viewCount || 0) + 1 } : m
        ));
      } catch { /* non-critical */ }
    }
  };

  const goToQuiz = (quizId) => navigate(`/quiz/${quizId}`);

  const categories            = [...new Set(materials.map(m => m.category))].sort();
  const interviewPrepMaterials = materials.filter(m => INTERVIEW_PREP_CATS.includes(m.category));

  /* ── Material Card ─────────────────────────────────────────────────────── */
  const MaterialCard = ({ material }) => {
    const color     = CATEGORY_COLORS[material.category] || '#667eea';
    const diff      = DIFFICULTY_CFG[material.difficulty] || DIFFICULTY_CFG.beginner;
    const isExpanded = expandedId === material._id;
    const quizzes   = quizzesMap[material._id] || [];
    const isSample  = material._id.startsWith('s');

    /* Build resource links list: stored links first, then fallback curated */
    const resolvePdfUrl = (u) => (!u ? u : u.startsWith('http') ? u : `http://localhost:5000${u}`);
    const storedLinks = [
      ...(material.videoUrl    ? [{ label:'Video Tutorial', url: material.videoUrl,                    type:'video' }] : []),
      ...(material.siteUrl     ? [{ label:'Official Site',  url: material.siteUrl,                    type:'site'  }] : []),
      ...(material.pdfUrl      ? [{ label:'PDF / Document', url: resolvePdfUrl(material.pdfUrl),       type:'pdf'   }] : []),
      ...(material.resourceLinks || []),
    ];
    const links = storedLinks.length > 0 ? storedLinks : (CURATED[material.title] || []);

    /* First video link for inline embed */
    const videoLink  = links.find(l => l.type === 'video' || getYouTubeId(l.url));
    const ytId       = videoLink ? getYouTubeId(videoLink.url) : null;
    const nonVideoLinks = links.filter(l => l !== videoLink || !ytId);

    return (
      <div style={{
        background:'white', borderRadius:'16px', overflow:'hidden',
        boxShadow:'0 4px 16px rgba(0,0,0,0.07)', border:'1px solid #e8eaf0',
        display:'flex', flexDirection:'column', transition:'all 0.3s ease',
      }}
        onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 14px 36px rgba(0,0,0,0.12)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)';    e.currentTarget.style.boxShadow='0 4px 16px rgba(0,0,0,0.07)'; }}
      >
        {/* ── Coloured header ── */}
        <div style={{ background:`linear-gradient(135deg,${color} 0%,${color}cc 100%)`, padding:'16px 18px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'8px', flexWrap:'wrap' }}>
            <span style={{ background:'rgba(255,255,255,0.25)', color:'white', padding:'3px 12px', borderRadius:'12px', fontSize:'12px', fontWeight:'700' }}>
              {material.category}
            </span>
            <div style={{ display:'flex', gap:'6px', alignItems:'center' }}>
              <span style={{ background:diff.bg, color:diff.color, padding:'3px 10px', borderRadius:'10px', fontSize:'11px', fontWeight:'700' }}>
                {diff.label}
              </span>
              {quizzes.length > 0 && (
                <span style={{ background:'rgba(255,255,255,0.9)', color:'#6c3483', padding:'3px 9px', borderRadius:'10px', fontSize:'11px', fontWeight:'800' }}>
                  📝 Quiz
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── Card body ── */}
        <div style={{ padding:'18px', flex:1, display:'flex', flexDirection:'column', gap:'10px' }}>
          <h3 style={{ fontSize:'16px', fontWeight:'700', color:'#1a1a2e', lineHeight:'1.4', margin:0 }}>
            {material.title}
          </h3>

          <p style={{ color:'#666', fontSize:'13px', lineHeight:'1.6', flex:1, margin:0,
            display:'-webkit-box', WebkitLineClamp:isExpanded?'unset':3,
            WebkitBoxOrient:'vertical', overflow:isExpanded?'visible':'hidden' }}>
            {material.description}
          </p>

          {/* Tags */}
          {(material.tags || []).length > 0 && (
            <div style={{ display:'flex', flexWrap:'wrap', gap:'5px' }}>
              {material.tags.slice(0,4).map((t,i) => (
                <span key={i} style={{ background:'#f0f0ff', color:'#667eea', padding:'2px 8px', borderRadius:'8px', fontSize:'11px', fontWeight:'500' }}>
                  #{t}
                </span>
              ))}
            </div>
          )}

          {/* ── Embedded YouTube player ── */}
          {isExpanded && ytId && (
            <div style={{ position:'relative', paddingBottom:'56.25%', height:0, borderRadius:'10px', overflow:'hidden', marginTop:'4px' }}>
              <iframe
                src={`https://www.youtube.com/embed/${ytId}?rel=0`}
                title={material.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ position:'absolute', top:0, left:0, width:'100%', height:'100%', border:'none' }}
              />
            </div>
          )}

          {/* ── Resource links (when expanded) ── */}
          {isExpanded && nonVideoLinks.length > 0 && (
            <div style={{ background:'#f8f9ff', borderRadius:'10px', padding:'12px 14px', border:'1px solid #e8eaf0' }}>
              <div style={{ fontSize:'12px', fontWeight:'700', color:'#555', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'8px' }}>
                📎 Resources
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
                {nonVideoLinks.map((lnk, i) => (
                  <a key={i} href={lnk.url} target="_blank" rel="noopener noreferrer"
                    onClick={() => handleAccess(material, lnk.url)}
                    style={{ display:'flex', alignItems:'center', gap:'8px', padding:'7px 10px', background:'white', borderRadius:'8px', border:'1px solid #e8eaf0', textDecoration:'none', color:'#1a1a2e', fontSize:'13px', fontWeight:'600', transition:'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background='#f0f0ff'}
                    onMouseLeave={e => e.currentTarget.style.background='white'}
                  >
                    <span style={{ fontSize:'16px', flexShrink:0 }}>{LINK_ICONS[lnk.type]||'📌'}</span>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{lnk.label}</div>
                      {lnk.description && (
                        <div style={{ fontSize:'11px', color:'#999', marginTop:'1px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{lnk.description}</div>
                      )}
                    </div>
                    <span style={{ fontSize:'11px', color:'#667eea', flexShrink:0 }}>↗</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* ── Quiz buttons (when expanded) ── */}
          {isExpanded && quizzes.length > 0 && (
            <div style={{ background:'linear-gradient(135deg,#f3e5f5,#e8eaf6)', borderRadius:'10px', padding:'14px', border:'1px solid #ce93d8' }}>
              <div style={{ fontSize:'13px', fontWeight:'700', color:'#6c3483', marginBottom:'10px' }}>
                📝 Available Quizzes ({quizzes.length})
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
                {quizzes.map(q => (
                  <div key={q._id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', background:'white', borderRadius:'8px', padding:'10px 14px', border:'1px solid #e1bee7' }}>
                    <div>
                      <div style={{ fontWeight:'700', color:'#1a1a2e', fontSize:'13px' }}>{q.title}</div>
                      <div style={{ fontSize:'11px', color:'#888', marginTop:'2px' }}>
                        {q.questions?.length || 0} questions · {q.timeLimit ? `${q.timeLimit} min` : 'No time limit'} · {q.difficulty}
                      </div>
                    </div>
                    <button onClick={() => goToQuiz(q._id)}
                      style={{ background:'linear-gradient(135deg,#8e24aa,#6c3483)', color:'white', border:'none', padding:'7px 16px', borderRadius:'8px', cursor:'pointer', fontWeight:'700', fontSize:'12px', whiteSpace:'nowrap' }}>
                      Take Quiz →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Footer row ── */}
          <div style={{ display:'flex', alignItems:'center', gap:'8px', marginTop:'4px', flexWrap:'wrap' }}>
            <span style={{ fontSize:'12px', color:'#999' }}>👁 {(material.viewCount||0).toLocaleString()} views</span>
            <div style={{ marginLeft:'auto', display:'flex', gap:'6px', flexWrap:'wrap' }}>
              {/* Expand/Collapse */}
              <button onClick={() => setExpandedId(isExpanded ? null : material._id)}
                style={{ background:'#f0f0ff', color:'#667eea', border:'1px solid #c5cae9', padding:'7px 13px', borderRadius:'8px', cursor:'pointer', fontWeight:'700', fontSize:'12px' }}>
                {isExpanded ? '▲ Less' : `▼ Resources${links.length > 0 ? ` (${links.length})` : ''}`}
              </button>
              {/* Quick access first link */}
              {links.length > 0 && !isExpanded && (
                <button onClick={() => handleAccess(material, links[0].url)}
                  style={{ background:`linear-gradient(135deg,${color},${color}cc)`, color:'white', border:'none', padding:'7px 14px', borderRadius:'8px', cursor:'pointer', fontWeight:'700', fontSize:'12px', display:'flex', alignItems:'center', gap:'5px' }}>
                  {LINK_ICONS[links[0].type]||'📌'} {links[0].label}
                </button>
              )}
              {/* Quiz quick button */}
              {quizzes.length > 0 && !isExpanded && (
                <button onClick={() => goToQuiz(quizzes[0]._id)}
                  style={{ background:'linear-gradient(135deg,#8e24aa,#6c3483)', color:'white', border:'none', padding:'7px 13px', borderRadius:'8px', cursor:'pointer', fontWeight:'700', fontSize:'12px' }}>
                  📝 Quiz
                </button>
              )}
              {/* No links yet fallback */}
              {links.length === 0 && !isExpanded && isSample && (
                <span style={{ color:'#ccc', fontSize:'12px', padding:'7px 4px' }}>Coming Soon</span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  /* ── Render ─────────────────────────────────────────────────────────────── */
  return (
    <>
      <Navbar />
      <main style={{ minHeight:'calc(100vh - 60px)', background:'#f8f9ff' }}>

        {/* Hero */}
        <div style={{ background:'linear-gradient(135deg,#667eea 0%,#764ba2 100%)', padding:'56px 20px 40px' }}>
          <div style={{ maxWidth:'860px', margin:'0 auto', textAlign:'center' }}>
            <h1 style={{ fontSize:'clamp(26px,5vw,42px)', fontWeight:'800', color:'white', marginBottom:'10px' }}>
              📚 Learning Materials
            </h1>
            <p style={{ color:'rgba(255,255,255,0.85)', fontSize:'17px', marginBottom:'28px' }}>
              Videos, docs, quizzes — everything you need to grow your skills
            </p>
            <div style={{ display:'flex', background:'white', borderRadius:'12px', padding:'6px', boxShadow:'0 10px 30px rgba(0,0,0,0.2)', maxWidth:'560px', margin:'0 auto' }}>
              <input type="text" placeholder="Search by title, category, or tag..."
                value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                style={{ flex:1, border:'none', padding:'10px 16px', fontSize:'14px', outline:'none', borderRadius:'8px', background:'transparent' }} />
              {searchQuery && (
                <button onClick={()=>setSearchQuery('')} style={{ background:'none', border:'none', color:'#999', cursor:'pointer', padding:'0 8px', fontSize:'18px' }}>×</button>
              )}
              <div style={{ background:'linear-gradient(135deg,#667eea,#764ba2)', borderRadius:'8px', padding:'10px 22px', color:'white', fontWeight:'700', fontSize:'14px' }}>
                Search
              </div>
            </div>
            <div style={{ display:'flex', gap:'24px', justifyContent:'center', marginTop:'28px', flexWrap:'wrap' }}>
              {[
                { label:'Materials', value:materials.length },
                { label:'Categories', value:categories.length },
                { label:'Quizzes Available', value:Object.values(quizzesMap).reduce((s,a)=>s+a.length,0) },
              ].map(s => (
                <div key={s.label} style={{ textAlign:'center' }}>
                  <div style={{ fontSize:'26px', fontWeight:'800', color:'white' }}>{s.value}</div>
                  <div style={{ fontSize:'12px', color:'rgba(255,255,255,0.75)', fontWeight:'600' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ background:'white', borderBottom:'2px solid #e8eaf0', position:'sticky', top:'60px', zIndex:40 }}>
          <div style={{ maxWidth:'1200px', margin:'0 auto', padding:'0 20px', display:'flex', gap:'4px' }}>
            {[
              { id:'all',            label:' All Materials' },
              { id:'interview-prep', label:' Interview Prep' },
            ].map(tab => (
              <button key={tab.id}
                onClick={()=>{ setActiveTab(tab.id); setSelectedCategory(''); setSelectedDiff(''); }}
                style={{ padding:'14px 22px', border:'none', background:'none', cursor:'pointer',
                  fontWeight:activeTab===tab.id?'800':'500', fontSize:'14px',
                  color:activeTab===tab.id?'#667eea':'#666',
                  borderBottom:activeTab===tab.id?'3px solid #667eea':'3px solid transparent', transition:'all 0.2s' }}>
                {tab.label}
                {tab.id === 'interview-prep' && (
                  <span style={{ marginLeft:'6px', background:'#28a745', color:'white', padding:'2px 7px', borderRadius:'8px', fontSize:'11px', fontWeight:'700' }}>
                    {interviewPrepMaterials.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Interview prep banner */}
        {activeTab === 'interview-prep' && (
          <div style={{ background:'linear-gradient(135deg,#28a745,#1b5e20)', padding:'28px 20px' }}>
            <div style={{ maxWidth:'860px', margin:'0 auto', display:'flex', gap:'20px', alignItems:'flex-start', flexWrap:'wrap' }}>
              <div style={{ fontSize:'48px' }}></div>
              <div>
                <h2 style={{ color:'white', fontWeight:'800', fontSize:'22px', marginBottom:'8px' }}>Interview Preparation Hub</h2>
                <p style={{ color:'rgba(255,255,255,0.9)', fontSize:'14px', lineHeight:'1.7', margin:0, maxWidth:'600px' }}>
                  DSA, System Design, HR rounds and company-specific prep — all in one place. Watch videos, read docs, then test yourself with quizzes.
                </p>
              </div>
            </div>
          </div>
        )}

        <div style={{ maxWidth:'1200px', margin:'0 auto', padding:'32px 20px' }}>
          {/* Filters */}
          <div style={{ display:'flex', gap:'12px', flexWrap:'wrap', marginBottom:'24px', alignItems:'center' }}>
            <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', flex:1, minWidth:0 }}>
              <button onClick={()=>setSelectedCategory('')}
                style={{ padding:'7px 18px', borderRadius:'20px', fontSize:'13px', fontWeight:'600', cursor:'pointer',
                  border:`2px solid ${!selectedCategory?'#667eea':'#e1e4e8'}`,
                  background:!selectedCategory?'linear-gradient(135deg,#667eea,#764ba2)':'white',
                  color:!selectedCategory?'white':'#666' }}>
                All
              </button>
              {(activeTab==='interview-prep'
                ? categories.filter(c => INTERVIEW_PREP_CATS.includes(c))
                : categories
              ).map(cat => {
                const active = selectedCategory === cat;
                const clr    = CATEGORY_COLORS[cat] || '#667eea';
                return (
                  <button key={cat} onClick={()=>setSelectedCategory(active?'':cat)}
                    style={{ padding:'7px 18px', borderRadius:'20px', fontSize:'13px', fontWeight:'600', cursor:'pointer',
                      border:`2px solid ${active?clr:'#e1e4e8'}`,
                      background:active?clr:'white', color:active?'white':'#666', transition:'all 0.2s' }}>
                    {cat}
                  </button>
                );
              })}
            </div>
            <select value={selectedDiff} onChange={e=>setSelectedDiff(e.target.value)}
              style={{ border:'2px solid #e1e4e8', borderRadius:'10px', padding:'8px 14px', fontSize:'13px', outline:'none', background:'white', fontWeight:'600', cursor:'pointer' }}>
              <option value="">All Levels</option>
              <option value="beginner">🟢 Beginner</option>
              <option value="intermediate">🟡 Intermediate</option>
              <option value="advanced">🔴 Advanced</option>
            </select>
            {(selectedCategory||selectedDiff||searchQuery) && (
              <button onClick={()=>{ setSearchQuery(''); setSelectedCategory(''); setSelectedDiff(''); }}
                style={{ background:'#ffebee', color:'#c62828', border:'1px solid #ef9a9a', padding:'7px 14px', borderRadius:'10px', cursor:'pointer', fontSize:'12px', fontWeight:'700' }}>
                ✕ Clear
              </button>
            )}
          </div>

          {!loading && (
            <p style={{ color:'#666', fontSize:'14px', marginBottom:'20px' }}>
              Showing <strong>{filtered.length}</strong> material{filtered.length!==1?'s':''}
              {selectedCategory && <> in <strong>"{selectedCategory}"</strong></>}
              {selectedDiff && <> · <strong>{DIFFICULTY_CFG[selectedDiff]?.label}</strong></>}
            </p>
          )}

          {loading && (
            <div style={{ textAlign:'center', padding:'80px', color:'#999' }}>
              <div style={{ fontSize:'40px', marginBottom:'16px' }}>⏳</div>
              <p>Loading materials...</p>
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div style={{ textAlign:'center', padding:'80px', color:'#999' }}>
              <div style={{ fontSize:'48px', marginBottom:'16px' }}>🔍</div>
              <p style={{ fontSize:'18px', fontWeight:'600', marginBottom:'8px' }}>No materials found</p>
              <button onClick={()=>{ setSearchQuery(''); setSelectedCategory(''); setSelectedDiff(''); }}
                style={{ background:'linear-gradient(135deg,#667eea,#764ba2)', color:'white', border:'none', padding:'10px 24px', borderRadius:'8px', cursor:'pointer', fontWeight:'600' }}>
                Clear Filters
              </button>
            </div>
          )}

          {!loading && filtered.length > 0 && (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(310px,1fr))', gap:'24px' }}>
              {filtered.map(m => <MaterialCard key={m._id} material={m} />)}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default LearningMaterialPage;
