import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../utils/axiosInstance';

const CATEGORIES = [
  'Web Development','Backend','DSA','Interview','Database',
  'DevOps','Mobile','Machine Learning','Design','Other',
];
const DIFFICULTIES  = ['beginner','intermediate','advanced'];
const CONTENT_TYPES = ['pdf','video','article','link'];
const LINK_TYPES    = ['video','pdf','article','site','other'];

const DIFF_COLORS = {
  beginner:     { color:'#28a745', bg:'#e8f5e9' },
  intermediate: { color:'#ffc107', bg:'#fff8e1' },
  advanced:     { color:'#ff6b6b', bg:'#ffebee' },
};

// Build full URL from a stored pdfUrl (relative or absolute)
const getFullUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  const base = process.env.REACT_APP_API_BASE_URL
    ? process.env.REACT_APP_API_BASE_URL.replace('/api', '')
    : 'http://localhost:5000';
  return `${base}${url}`;
};

const EMPTY_FORM = {
  title:'', description:'', category:'Web Development',
  contentType:'pdf', pdfUrl:'', videoUrl:'', siteUrl:'',
  difficulty:'beginner', tags:'',
  resourceLinks: [],
};

const EMPTY_LINK = { label:'', url:'', type:'video', description:'' };

/* ─────────────────────── Main Component ─────────────────────────────── */
const ManageLearningMaterials = () => {
  const [materials,  setMaterials]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [saving,     setSaving]     = useState(false);
  const [error,      setError]      = useState('');
  const [success,    setSuccess]    = useState('');
  const [showForm,   setShowForm]   = useState(false);
  const [editId,     setEditId]     = useState(null);
  const [form,       setForm]       = useState(EMPTY_FORM);
  const [pdfFile,    setPdfFile]    = useState(null);   // File object for upload
  const [deleteId,   setDeleteId]   = useState(null);
  const [filterCat,  setFilterCat]  = useState('');
  const [search,     setSearch]     = useState('');
  const [previewId,  setPreviewId]  = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => { fetchMaterials(); }, []);

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const res  = await axiosInstance.get('/learning?limit=200&all=true');
      const data = res.data?.data?.materials || res.data?.data || [];
      setMaterials(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load materials');
    } finally { setLoading(false); }
  };

  /* ── Form helpers ── */
  const openCreate = () => {
    setForm(EMPTY_FORM); setEditId(null); setPdfFile(null); setError(''); setShowForm(true);
  };
  const openEdit = (m) => {
    setForm({
      title:       m.title || '',
      description: m.description || '',
      category:    m.category || 'Web Development',
      contentType: m.contentType || 'pdf',
      pdfUrl:      m.pdfUrl   || '',
      videoUrl:    m.videoUrl || '',
      siteUrl:     m.siteUrl  || '',
      difficulty:  m.difficulty || 'beginner',
      tags:        (m.tags || []).join(', '),
      resourceLinks: m.resourceLinks ? m.resourceLinks.map(r => ({ ...r })) : [],
    });
    setPdfFile(null);
    setEditId(m._id); setError(''); setShowForm(true);
  };
  const closeForm = () => { setShowForm(false); setEditId(null); setPdfFile(null); setError(''); };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  /* ── Resource link helpers ── */
  const addLink = () =>
    setForm(prev => ({ ...prev, resourceLinks: [...prev.resourceLinks, { ...EMPTY_LINK }] }));

  const removeLink = (i) =>
    setForm(prev => ({ ...prev, resourceLinks: prev.resourceLinks.filter((_, idx) => idx !== i) }));

  const updateLink = (i, field, value) =>
    setForm(prev => {
      const links = prev.resourceLinks.map((l, idx) => idx === i ? { ...l, [field]: value } : l);
      return { ...prev, resourceLinks: links };
    });

  /* ── Submit — uses FormData so file upload works ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      setError('Title and description are required.'); return;
    }
    try {
      setSaving(true); setError('');

      const fd = new FormData();
      fd.append('title',       form.title.trim());
      fd.append('description', form.description.trim());
      fd.append('category',    form.category);
      fd.append('contentType', form.contentType);
      fd.append('videoUrl',    form.videoUrl.trim());
      fd.append('siteUrl',     form.siteUrl.trim());
      fd.append('difficulty',  form.difficulty);
      fd.append('tags',        form.tags);
      fd.append('resourceLinks', JSON.stringify(
        form.resourceLinks.filter(l => l.url && l.label)
      ));

      // If a file was selected, attach it (backend picks it up as req.file)
      if (pdfFile) {
        fd.append('pdf', pdfFile);
      } else {
        // No file — send the URL text field so backend keeps/updates it
        fd.append('pdfUrl', form.pdfUrl.trim());
      }

      if (editId) {
        await axiosInstance.put(`/learning/${editId}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setSuccess('Material updated!');
      } else {
        await axiosInstance.post('/learning', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setSuccess('Material created!');
      }
      closeForm(); fetchMaterials();
      setTimeout(() => setSuccess(''), 3500);
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed.');
    } finally { setSaving(false); }
  };

  const handleToggleActive = async (m) => {
    try {
      await axiosInstance.patch(`/learning/${m._id}`, { isActive: !m.isActive });
      setMaterials(prev => prev.map(x => x._id === m._id ? { ...x, isActive: !m.isActive } : x));
    } catch (err) { setError(err.response?.data?.message || 'Toggle failed'); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await axiosInstance.delete(`/learning/${deleteId}`);
      setMaterials(prev => prev.filter(m => m._id !== deleteId));
      setDeleteId(null); setSuccess('Deleted.'); setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Delete failed'); setDeleteId(null); }
  };

  /* ── Filtered list ── */
  const displayed = materials.filter(m => {
    if (filterCat && m.category !== filterCat) return false;
    if (search) {
      const q = search.toLowerCase();
      return m.title.toLowerCase().includes(q) ||
             m.category.toLowerCase().includes(q) ||
             (m.tags || []).some(t => t.toLowerCase().includes(q));
    }
    return true;
  });

  const totalViews = materials.reduce((s, m) => s + (m.viewCount || 0), 0);
  const statCards  = [
    { label:'Total Materials', value: materials.length,                         color:'#667eea' },
    { label:'Active',          value: materials.filter(m => m.isActive).length, color:'#28a745' },
    { label:'Inactive',        value: materials.filter(m => !m.isActive).length,color:'#ff6b6b' },
    { label:'Total Views',     value: totalViews.toLocaleString(),              color:'#ffc107' },
  ];

  return (
    <div>
      {error   && <div style={alertStyle('red')}>{error}</div>}
      {success && <div style={alertStyle('green')}>✅ {success}</div>}

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))', gap:'14px', marginBottom:'24px' }}>
        {statCards.map((s,i) => (
          <div key={i} style={{ background:`${s.color}12`, border:`1px solid ${s.color}30`, borderRadius:'12px', padding:'16px', textAlign:'center' }}>
            <div style={{ fontSize:'26px', fontWeight:'800', color:s.color }}>{s.value}</div>
            <div style={{ fontSize:'12px', color:'#666', marginTop:'3px', fontWeight:'600' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display:'flex', gap:'12px', flexWrap:'wrap', alignItems:'center', marginBottom:'20px' }}>
        <input type="text" placeholder="Search title, category, tags..." value={search}
          onChange={e=>setSearch(e.target.value)}
          style={{ flex:1, minWidth:'180px', ...inputStyle }} />
        <select value={filterCat} onChange={e=>setFilterCat(e.target.value)} style={inputStyle}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
        </select>
        <button onClick={openCreate} style={btnPrimary}>+ Add Material</button>
      </div>

      {loading && <div style={{ textAlign:'center', padding:'60px', color:'#999' }}>Loading...</div>}

      {/* Table */}
      {!loading && (
        <div style={{ overflowX:'auto' }}>
          {displayed.length === 0 ? (
            <div style={{ textAlign:'center', padding:'60px', color:'#999', background:'#f8f9ff', borderRadius:'12px', border:'1px dashed #e1e4e8' }}>
              No materials. Click "+ Add Material" to create one.
            </div>
          ) : (
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'13px' }}>
              <thead>
                <tr style={{ background:'linear-gradient(135deg,#667eea,#764ba2)' }}>
                  {['Title','Category','Type','Difficulty','Links','Views','Status','Actions'].map(h=>(
                    <th key={h} style={{ padding:'11px 14px', color:'white', textAlign:'left', fontWeight:'600', whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {displayed.map((m,i) => {
                  const diff = DIFF_COLORS[m.difficulty] || DIFF_COLORS.beginner;
                  const expanded = previewId === m._id;
                  const totalLinks = (m.resourceLinks||[]).length + (m.videoUrl?1:0) + (m.siteUrl?1:0) + (m.pdfUrl?1:0);
                  return (
                    <React.Fragment key={m._id}>
                      <tr style={{ background: i%2===0?'white':'#fafafa', opacity:m.isActive?1:0.55 }}>
                        <td style={{ padding:'11px 14px', fontWeight:'600', color:'#1a1a2e', maxWidth:'200px' }}>
                          <div style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }} title={m.title}>{m.title}</div>
                        </td>
                        <td style={{ padding:'11px 14px', color:'#555' }}>{m.category}</td>
                        <td style={{ padding:'11px 14px', color:'#555', textTransform:'capitalize' }}>{m.contentType||'pdf'}</td>
                        <td style={{ padding:'11px 14px' }}>
                          <span style={{ ...diff, padding:'3px 10px', borderRadius:'8px', fontSize:'11px', fontWeight:'700', textTransform:'capitalize' }}>
                            {m.difficulty||'beginner'}
                          </span>
                        </td>
                        <td style={{ padding:'11px 14px' }}>
                          <button onClick={()=>setPreviewId(expanded?null:m._id)}
                            style={{ background:'#f0f0ff', color:'#667eea', border:'none', padding:'3px 10px', borderRadius:'8px', cursor:'pointer', fontSize:'11px', fontWeight:'700' }}>
                            {totalLinks} link{totalLinks!==1?'s':''} {expanded?'▲':'▼'}
                          </button>
                        </td>
                        <td style={{ padding:'11px 14px', color:'#666' }}>{(m.viewCount||0).toLocaleString()}</td>
                        <td style={{ padding:'11px 14px' }}>
                          <button onClick={()=>handleToggleActive(m)}
                            style={{ padding:'4px 12px', borderRadius:'10px', fontSize:'11px', fontWeight:'700', cursor:'pointer', border:'none',
                              background:m.isActive?'#e8f5e9':'#ffebee', color:m.isActive?'#1b5e20':'#c62828' }}>
                            {m.isActive?'Active':'Inactive'}
                          </button>
                        </td>
                        <td style={{ padding:'11px 14px' }}>
                          <div style={{ display:'flex', gap:'6px' }}>
                            <button onClick={()=>openEdit(m)} style={{ background:'#e3f2fd', color:'#1565c0', border:'none', padding:'5px 11px', borderRadius:'6px', cursor:'pointer', fontSize:'12px', fontWeight:'600' }}>Edit</button>
                            <button onClick={()=>setDeleteId(m._id)} style={{ background:'#ffebee', color:'#c62828', border:'none', padding:'5px 11px', borderRadius:'6px', cursor:'pointer', fontSize:'12px', fontWeight:'600' }}>Delete</button>
                          </div>
                        </td>
                      </tr>
                      {/* Expanded links preview */}
                      {expanded && (
                        <tr>
                          <td colSpan={8} style={{ background:'#f0f0ff', padding:'14px 20px', borderBottom:'2px solid #e1e4e8' }}>
                            <div style={{ display:'flex', flexWrap:'wrap', gap:'8px' }}>
                              {m.pdfUrl && <LinkBadge label="PDF / Primary" url={getFullUrl(m.pdfUrl)} type="pdf" />}
                              {m.videoUrl && <LinkBadge label="Video" url={m.videoUrl} type="video" />}
                              {m.siteUrl  && <LinkBadge label="Site / Docs" url={m.siteUrl}  type="site" />}
                              {(m.resourceLinks||[]).map((rl,ri)=>(
                                <LinkBadge key={ri} label={rl.label} url={rl.url} type={rl.type} />
                              ))}
                              {totalLinks===0 && <span style={{ color:'#999', fontSize:'13px' }}>No resource links added yet.</span>}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ── Create / Edit Modal ── */}
      {showForm && (
        <div onClick={closeForm} style={overlayStyle}>
          <div onClick={e=>e.stopPropagation()} style={{ ...modalBox, maxWidth:'720px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'22px' }}>
              <h2 style={{ fontSize:'20px', fontWeight:'800', color:'#1a1a2e', margin:0 }}>
                {editId ? '✏️ Edit Material' : '➕ Add New Material'}
              </h2>
              <button onClick={closeForm} style={closeBtn}>×</button>
            </div>

            {error && <div style={alertStyle('red')}>{error}</div>}

            <form onSubmit={handleSubmit}>
              <div style={{ display:'grid', gap:'16px' }}>

                {/* Title */}
                <Field label="Title *">
                  <input name="title" value={form.title} onChange={handleChange}
                    placeholder="e.g. React.js Complete Guide" required style={inputStyle} />
                </Field>

                {/* Description */}
                <Field label="Description *">
                  <textarea name="description" value={form.description} onChange={handleChange}
                    rows={3} required style={{ ...inputStyle, resize:'vertical', fontFamily:'inherit' }} />
                </Field>

                {/* Category + Difficulty */}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
                  <Field label="Category *">
                    <select name="category" value={form.category} onChange={handleChange} style={inputStyle}>
                      {CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
                    </select>
                  </Field>
                  <Field label="Difficulty">
                    <select name="difficulty" value={form.difficulty} onChange={handleChange} style={inputStyle}>
                      {DIFFICULTIES.map(d=><option key={d} value={d}>{d.charAt(0).toUpperCase()+d.slice(1)}</option>)}
                    </select>
                  </Field>
                </div>

                {/* Content Type */}
                <Field label="Content Type">
                  <select name="contentType" value={form.contentType} onChange={handleChange} style={inputStyle}>
                    {CONTENT_TYPES.map(c=><option key={c} value={c}>{c.toUpperCase()}</option>)}
                  </select>
                </Field>

                {/* ── PDF Upload or URL ── */}
                <div style={{ background:'#f8f9ff', borderRadius:'12px', padding:'16px', border:'1px solid #e8eaf0' }}>
                  <label style={{ ...labelStyle, marginBottom:'12px', color:'#667eea' }}>
                    📄 PDF / Document
                  </label>

                  {/* Show current saved PDF when editing */}
                  {editId && form.pdfUrl && !pdfFile && (
                    <div style={{ display:'flex', alignItems:'center', gap:'10px', background:'#e8f5e9', border:'1px solid #a5d6a7', borderRadius:'8px', padding:'10px 14px', marginBottom:'12px' }}>
                      <span style={{ fontSize:'20px' }}>📄</span>
                      <div style={{ flex:1, overflow:'hidden' }}>
                        <div style={{ fontWeight:'700', color:'#1b5e20', fontSize:'13px' }}>Current PDF</div>
                        <div style={{ color:'#555', fontSize:'11px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                          {form.pdfUrl.split('/').pop()}
                        </div>
                      </div>
                      <a href={getFullUrl(form.pdfUrl)} target="_blank" rel="noopener noreferrer"
                        style={{ background:'#28a745', color:'white', padding:'4px 12px', borderRadius:'6px', fontSize:'12px', fontWeight:'700', textDecoration:'none', whiteSpace:'nowrap' }}>
                        View ↗
                      </a>
                    </div>
                  )}

                  {/* File selected preview */}
                  {pdfFile && (
                    <div style={{ display:'flex', alignItems:'center', gap:'10px', background:'#e3f2fd', border:'1px solid #90caf9', borderRadius:'8px', padding:'10px 14px', marginBottom:'12px' }}>
                      <span style={{ fontSize:'20px' }}>📄</span>
                      <div style={{ flex:1 }}>
                        <div style={{ fontWeight:'700', color:'#1565c0', fontSize:'13px' }}>{pdfFile.name}</div>
                        <div style={{ color:'#555', fontSize:'11px' }}>{(pdfFile.size / 1024).toFixed(1)} KB — ready to upload</div>
                      </div>
                      <button type="button" onClick={() => { setPdfFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                        style={{ background:'#ffebee', color:'#c62828', border:'none', padding:'4px 10px', borderRadius:'6px', cursor:'pointer', fontSize:'12px', fontWeight:'700' }}>
                        ✕
                      </button>
                    </div>
                  )}

                  {/* Upload button */}
                  <div style={{ display:'flex', gap:'10px', alignItems:'center', marginBottom:'10px' }}>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      style={{ display:'none' }}
                      onChange={e => {
                        const f = e.target.files?.[0];
                        if (f) { setPdfFile(f); setForm(prev => ({ ...prev, pdfUrl: '' })); }
                      }}
                    />
                    <button type="button"
                      onClick={() => fileInputRef.current?.click()}
                      style={{ background:'#667eea', color:'white', border:'none', padding:'9px 18px', borderRadius:'8px', cursor:'pointer', fontWeight:'700', fontSize:'13px' }}>
                      📤 {pdfFile ? 'Change File' : editId && form.pdfUrl ? 'Replace File' : 'Upload PDF'}
                    </button>
                    <span style={{ color:'#999', fontSize:'12px' }}>PDF, DOC, DOCX — max 5MB</span>
                  </div>

                  {/* URL field — only shown when no file selected */}
                  {!pdfFile && (
                    <div>
                      <label style={{ fontSize:'12px', color:'#888', fontWeight:'600', display:'block', marginBottom:'5px' }}>
                        — or paste a URL instead —
                      </label>
                      <input name="pdfUrl" value={form.pdfUrl} onChange={handleChange}
                        placeholder="https://example.com/document.pdf"
                        style={{ ...inputStyle, fontSize:'13px' }} />
                    </div>
                  )}
                </div>

                {/* Video URL */}
                <Field label="🎬 YouTube / Video URL">
                  <input name="videoUrl" value={form.videoUrl} onChange={handleChange}
                    placeholder="https://www.youtube.com/watch?v=... or youtu.be/..."
                    style={inputStyle} />
                  <p style={{ fontSize:'11px', color:'#999', marginTop:'4px' }}>
                    Paste a YouTube URL — it will be embedded as a video player on the learning page.
                  </p>
                </Field>

                {/* Site URL */}
                <Field label="🔗 Official Site / Docs URL">
                  <input name="siteUrl" value={form.siteUrl} onChange={handleChange}
                    placeholder="https://reactjs.org or https://docs.python.org"
                    style={inputStyle} />
                </Field>

                {/* Tags */}
                <Field label="Tags (comma-separated)">
                  <input name="tags" value={form.tags} onChange={handleChange}
                    placeholder="react, hooks, javascript" style={inputStyle} />
                </Field>

                {/* Resource Links */}
                <div>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'10px' }}>
                    <label style={labelStyle}>📎 Additional Resource Links</label>
                    <button type="button" onClick={addLink}
                      style={{ background:'#f0f0ff', color:'#667eea', border:'1px solid #667eea', padding:'4px 12px', borderRadius:'6px', cursor:'pointer', fontSize:'12px', fontWeight:'700' }}>
                      + Add Link
                    </button>
                  </div>

                  {form.resourceLinks.length === 0 && (
                    <div style={{ color:'#bbb', fontSize:'12px', padding:'10px', background:'#fafafa', borderRadius:'8px', border:'1px dashed #e1e4e8', textAlign:'center' }}>
                      No extra links yet. Click "+ Add Link" to add videos, PDFs, articles, or websites.
                    </div>
                  )}

                  {form.resourceLinks.map((link, i) => (
                    <div key={i} style={{ background:'#f8f9ff', borderRadius:'10px', padding:'14px', marginBottom:'10px', border:'1px solid #e8eaf0' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'8px' }}>
                        <span style={{ fontWeight:'700', fontSize:'13px', color:'#667eea' }}>Link #{i+1}</span>
                        <button type="button" onClick={()=>removeLink(i)}
                          style={{ background:'#ffebee', color:'#c62828', border:'none', padding:'3px 10px', borderRadius:'6px', cursor:'pointer', fontSize:'12px', fontWeight:'600' }}>
                          Remove
                        </button>
                      </div>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 120px', gap:'10px', marginBottom:'8px' }}>
                        <input placeholder="Label e.g. 'Crash Course Video'" value={link.label}
                          onChange={e=>updateLink(i,'label',e.target.value)} style={{ ...inputStyle, fontSize:'12px' }} />
                        <select value={link.type} onChange={e=>updateLink(i,'type',e.target.value)} style={{ ...inputStyle, fontSize:'12px' }}>
                          {LINK_TYPES.map(t=><option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                      <input placeholder="URL https://..." value={link.url}
                        onChange={e=>updateLink(i,'url',e.target.value)}
                        style={{ ...inputStyle, fontSize:'12px', marginBottom:'8px', display:'block' }} />
                      <input placeholder="Short description (optional)" value={link.description}
                        onChange={e=>updateLink(i,'description',e.target.value)}
                        style={{ ...inputStyle, fontSize:'12px' }} />
                    </div>
                  ))}
                </div>

              </div>

              <div style={{ display:'flex', gap:'12px', marginTop:'22px' }}>
                <button type="button" onClick={closeForm}
                  style={{ flex:1, padding:'12px', background:'#f5f5f5', color:'#333', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:'600', fontSize:'14px' }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  style={{ flex:2, padding:'12px', background:saving?'#ccc':'linear-gradient(135deg,#667eea,#764ba2)', color:'white', border:'none', borderRadius:'8px', cursor:saving?'not-allowed':'pointer', fontWeight:'700', fontSize:'14px' }}>
                  {saving ? 'Saving...' : editId ? 'Update Material' : 'Create Material'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirm ── */}
      {deleteId && (
        <div style={overlayStyle}>
          <div style={{ ...modalBox, maxWidth:'380px', textAlign:'center' }}>
            <div style={{ fontSize:'44px', marginBottom:'14px' }}>🗑️</div>
            <h3 style={{ fontSize:'18px', fontWeight:'800', color:'#1a1a2e', marginBottom:'10px' }}>Delete Material?</h3>
            <p style={{ color:'#555', fontSize:'14px', marginBottom:'24px', lineHeight:'1.6' }}>
              This permanently removes the material and cannot be undone.
            </p>
            <div style={{ display:'flex', gap:'12px' }}>
              <button onClick={()=>setDeleteId(null)} style={{ flex:1, padding:'12px', background:'#f5f5f5', color:'#333', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:'600' }}>Cancel</button>
              <button onClick={handleDelete} style={{ flex:1, padding:'12px', background:'#dc3545', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:'700' }}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── Sub-components ─── */
const Field = ({ label, children }) => (
  <div>
    <label style={labelStyle}>{label}</label>
    {children}
  </div>
);

const LinkBadge = ({ label, url, type }) => {
  const icons = { video:'🎬', pdf:'📄', article:'📝', site:'🔗', other:'📌' };
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      style={{ display:'inline-flex', alignItems:'center', gap:'5px', background:'white', border:'1px solid #c5cae9', borderRadius:'8px', padding:'4px 12px', textDecoration:'none', color:'#1a1a2e', fontSize:'12px', fontWeight:'600' }}>
      {icons[type]||'📌'} {label}
    </a>
  );
};

/* ─── Style constants ─── */
const labelStyle  = { display:'block', fontWeight:'600', fontSize:'13px', color:'#333', marginBottom:'6px' };
const inputStyle  = { width:'100%', border:'2px solid #e1e4e8', borderRadius:'8px', padding:'10px 14px', fontSize:'14px', outline:'none', boxSizing:'border-box', background:'white' };
const btnPrimary  = { background:'linear-gradient(135deg,#667eea,#764ba2)', color:'white', border:'none', padding:'9px 20px', borderRadius:'8px', cursor:'pointer', fontWeight:'700', fontSize:'13px', whiteSpace:'nowrap' };
const overlayStyle= { position:'fixed', inset:0, background:'rgba(0,0,0,0.55)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:9999, padding:'20px' };
const modalBox    = { background:'white', borderRadius:'16px', padding:'32px', width:'100%', boxShadow:'0 25px 60px rgba(0,0,0,0.25)', maxHeight:'92vh', overflowY:'auto' };
const closeBtn    = { background:'#f0f0f0', border:'none', borderRadius:'8px', padding:'6px 12px', cursor:'pointer', fontSize:'18px', color:'#666' };
const alertStyle  = (c) => ({
  background: c==='red'?'#ffebee':'#e8f5e9',
  color:      c==='red'?'#c62828':'#1b5e20',
  padding:'12px 16px', borderRadius:'8px', marginBottom:'16px', fontSize:'13px', fontWeight:'600',
});

export default ManageLearningMaterials;
