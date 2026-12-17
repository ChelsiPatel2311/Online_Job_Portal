import React from 'react';
const AC = '#00897b';
const T3 = ({ resumeData: r }) => {
  const p = r?.personalInfo || {};
  const levelPct = { Beginner: 25, Intermediate: 50, Advanced: 75, Expert: 100 };
  const SH = ({ children }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', marginTop: '20px' }}>
      <div style={{ width: '4px', height: '20px', background: AC, borderRadius: '2px', flexShrink: 0 }} />
      <span style={{ fontSize: '13px', fontWeight: '800', color: AC, textTransform: 'uppercase', letterSpacing: '1px' }}>{children}</span>
    </div>
  );
  return (
    <div style={{ fontFamily: "'Helvetica Neue', Arial, sans-serif", background: 'white', minHeight: '297mm', position: 'relative', borderLeft: `4px solid ${AC}` }}>
      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${AC}15, ${AC}05)`, padding: '32px 40px 24px', borderBottom: `2px solid ${AC}30` }}>
        <div style={{ fontSize: '30px', fontWeight: '800', color: AC, marginBottom: '4px', letterSpacing: '-0.5px' }}>{p.fullName || 'Your Name'}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '12px', color: '#555', marginTop: '8px' }}>
          {p.email    && <span>✉ {p.email}</span>}
          {p.phone    && <span>📞 {p.phone}</span>}
          {p.location && <span>📍 {p.location}</span>}
          {p.linkedIn && <span>🔗 {p.linkedIn}</span>}
          {p.github   && <span>💻 {p.github}</span>}
        </div>
      </div>
      <div style={{ padding: '24px 40px' }}>
        {p.summary && (<><SH>Summary</SH><p style={{ fontSize: '13px', lineHeight: '1.7', color: '#444', background: `${AC}08`, padding: '12px 16px', borderRadius: '8px', borderLeft: `3px solid ${AC}` }}>{p.summary}</p></>)}
        {r?.experience?.length > 0 && (<><SH>Experience</SH>{r.experience.map((e, i) => (<div key={i} style={{ marginBottom: '14px', background: '#fafafa', borderRadius: '8px', padding: '12px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}><div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: '4px' }}><span style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>{e.jobTitle}</span><span style={{ color: AC, fontSize: '12px', fontWeight: '600' }}>{e.startDate}{e.startDate && ' – '}{e.isCurrent ? 'Present' : e.endDate}</span></div><div style={{ color: '#555', fontSize: '13px', marginBottom: '4px' }}>{e.company}{e.location && `, ${e.location}`}</div>{e.description && <div style={{ color: '#666', fontSize: '12px', lineHeight: '1.6' }}>{e.description}</div>}</div>))}</>)}
        {r?.education?.length > 0 && (<><SH>Education</SH>{r.education.map((e, i) => (<div key={i} style={{ marginBottom: '12px', background: '#fafafa', borderRadius: '8px', padding: '12px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}><div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}><span style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>{e.degree}{e.fieldOfStudy && ` in ${e.fieldOfStudy}`}</span><span style={{ color: AC, fontSize: '12px', fontWeight: '600' }}>{e.startYear}{e.startYear && ' – '}{e.endYear}</span></div><div style={{ color: '#555', fontSize: '13px' }}>{e.institution}</div>{e.grade && <div style={{ color: '#888', fontSize: '12px' }}>Grade: {e.grade}</div>}</div>))}</>)}
        {r?.skills?.length > 0 && (<><SH>Skills</SH><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>{r.skills.map((s, i) => (<div key={i}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '3px' }}><span style={{ fontWeight: '600', color: '#333' }}>{s.name}</span><span style={{ color: AC }}>{s.level}</span></div><div style={{ background: '#e0f2f1', borderRadius: '4px', height: '6px' }}><div style={{ background: AC, height: '6px', borderRadius: '4px', width: `${levelPct[s.level] || 50}%`, transition: 'width 0.5s' }} /></div></div>))}</div></>)}
        {r?.projects?.length > 0 && (<><SH>Projects</SH>{r.projects.map((p, i) => (<div key={i} style={{ marginBottom: '12px', background: '#fafafa', borderRadius: '8px', padding: '12px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}><div style={{ fontWeight: '700', color: AC, fontSize: '13px', marginBottom: '4px' }}>{p.title}</div>{p.techStack && <div style={{ fontSize: '11px', color: '#888', marginBottom: '4px' }}>{p.techStack}</div>}{p.description && <div style={{ fontSize: '12px', color: '#666', lineHeight: '1.5' }}>{p.description}</div>}</div>))}</>)}
        {r?.certifications?.length > 0 && (<><SH>Certifications</SH>{r.certifications.map((c, i) => (<div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: `${AC}10`, borderRadius: '6px', marginBottom: '6px' }}><div><span style={{ fontWeight: '600', color: '#1a1a2e', fontSize: '13px' }}>{c.name}</span>{c.issuer && <span style={{ color: '#666', fontSize: '12px' }}> — {c.issuer}</span>}</div><span style={{ color: AC, fontSize: '12px', fontWeight: '600' }}>{c.issueDate}</span></div>))}</>)}
      </div>
    </div>
  );
};
export default T3;