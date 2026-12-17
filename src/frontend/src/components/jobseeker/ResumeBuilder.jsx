import { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../utils/axiosInstance';

// ── Templates ─────────────────────────────────────────────────
const TEMPLATES = [
  { id: 'modern',  name: 'Modern',  desc: 'Two-column with coloured sidebar', color: '#667eea', bg: '#f0f0ff' },
  { id: 'classic', name: 'Classic', desc: 'Traditional single-column format',  color: '#2c3e50', bg: '#f0f4f8' },
  { id: 'minimal', name: 'Minimal', desc: 'Clean whitespace-focused layout',   color: '#00b894', bg: '#f0fff8' },
];

const EMPTY = {
  title: 'My Resume', template: 'modern',
  fullName: '', email: '', phone: '', address: '',
  linkedinUrl: '', githubUrl: '', portfolioUrl: '', summary: '',
  education: [{ degree: '', institution: '', board: '', year: '', percentage: '', cgpa: '' }],
  experience: [{ role: '', company: '', duration: '', responsibilities: '' }],
  technicalSkills: [], softSkills: [], toolsKnown: [],
  projects: [{ name: '', description: '', techStack: '', link: '' }],
  certifications: [{ name: '', issuer: '', year: '', credentialUrl: '' }],
  languages: [], achievements: '',
};

const inp = { width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px', padding: '9px 12px', fontSize: '13px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' };
const lbl = { display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '12px', color: '#555', textTransform: 'uppercase', letterSpacing: '0.4px' };

const SH = ({ t }) => (
  <div style={{ fontSize: '12px', fontWeight: '800', color: '#667eea', textTransform: 'uppercase', letterSpacing: '0.8px', borderBottom: '2px solid #e3f2fd', paddingBottom: '6px', marginBottom: '14px', marginTop: '22px' }}>{t}</div>
);

const TagInput = ({ label, tags, onChange }) => {
  const [val, setVal] = useState('');
  const add = () => { const t = val.trim(); if (t && !tags.includes(t)) onChange([...tags, t]); setVal(''); };
  return (
    <div style={{ marginBottom: '14px' }}>
      <label style={lbl}>{label}</label>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
        <input value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} placeholder={`Type and press Enter`} style={{ ...inp, flex: 1 }} onFocus={e => e.target.style.borderColor = '#667eea'} onBlur={e => e.target.style.borderColor = '#e1e4e8'} />
        <button type="button" onClick={add} style={{ background: '#667eea', color: 'white', border: 'none', padding: '9px 14px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '13px' }}>+ Add</button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {tags.map((t, i) => (
          <span key={i} style={{ background: '#f0f0ff', color: '#667eea', border: '1px solid #c5cae9', padding: '4px 10px', borderRadius: '14px', fontSize: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '5px' }}>
            {t}
            <button type="button" onClick={() => onChange(tags.filter((_, idx) => idx !== i))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#c62828', fontSize: '14px', lineHeight: 1, padding: 0 }}>x</button>
          </span>
        ))}
      </div>
    </div>
  );
};