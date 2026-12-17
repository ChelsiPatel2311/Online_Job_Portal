import React from 'react';
const T4 = ({ resumeData: r }) => {
  const p = r?.personalInfo || {};
  const SH = ({ children }) => (
    <div style={{ fontSize: '11px', fontWeight: '700', color: '#999', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '10px', marginTop: '24px' }}>{children}</div>
  );
  const Div = () => <div style={{ borderTop: '1px solid #eee', margin: '16px 0' }} />;
  return (
    <div style={{ fontFamily: "'Helvetica Neue', Arial, sans-serif", background: 'white', padding: '48px 52px', minHeight: '297mm', boxSizing: 'border-box', color: '#333' }}>
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '32px', fontWeight: '300', color: '#111', letterSpacing: '-1px', marginBottom: '6px' }}>{p.fullName || 'Your Name'}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', fontSize: '12px', color: '#888' }}>
          {p.email    && <span>{p.email}</span>}
          {p.phone    && <span>{p.phone}</span>}
          {p.location && <span>{p.location}</span>}
          {p.linkedIn && <span>{p.linkedIn}</span>}
          {p.github   && <span>{p.github}</span>}
        </div>
      </div>
      <Div />
      {p.summary && (<><SH>Summary</SH><p style={{ fontSize: '13px', lineHeight: '1.8', color: '#555', fontWeight: '300' }}>{p.summary}</p><Div /></>)}
      {r?.experience?.length > 0 && (<><SH>Experience</SH>{r.experience.map((e, i) => (<div key={i} style={{ marginBottom: '16px' }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap' }}><span style={{ fontWeight: '600', fontSize: '14px', color: '#111' }}>{e.jobTitle}</span><span style={{ fontSize: '12px', color: '#aaa' }}>{e.startDate}{e.startDate && ' – '}{e.isCurrent ? 'Present' : e.endDate}</span></div><div style={{ fontSize: '13px', color: '#777', marginBottom: '4px' }}>{e.company}{e.location && `, ${e.location}`}</div>{e.description && <div style={{ fontSize: '12px', color: '#888', lineHeight: '1.7', fontWeight: '300' }}>{e.description}</div>}</div>))}<Div /></>)}
      {r?.education?.length > 0 && (<><SH>Education</SH>{r.education.map((e, i) => (<div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', marginBottom: '10px' }}><div><div style={{ fontWeight: '600', fontSize: '14px', color: '#111' }}>{e.degree}{e.fieldOfStudy && ` in ${e.fieldOfStudy}`}</div><div style={{ fontSize: '13px', color: '#777' }}>{e.institution}{e.grade && ` · ${e.grade}`}</div></div><span style={{ fontSize: '12px', color: '#aaa' }}>{e.startYear}{e.startYear && ' – '}{e.endYear}</span></div>))}<Div /></>)}
      {r?.skills?.length > 0 && (<><SH>Skills</SH><div style={{ fontSize: '13px', color: '#555', lineHeight: '1.8' }}>{r.skills.map((s, i) => (<span key={i}>{s.name}{i < r.skills.length - 1 ? ', ' : ''}</span>))}</div><Div /></>)}
      {r?.projects?.length > 0 && (<><SH>Projects</SH>{r.projects.map((p, i) => (<div key={i} style={{ marginBottom: '12px' }}><div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}><span style={{ fontWeight: '600', fontSize: '13px', color: '#111' }}>{p.title}</span>{p.techStack && <span style={{ fontSize: '11px', color: '#aaa' }}>{p.techStack}</span>}</div>{p.description && <div style={{ fontSize: '12px', color: '#888', lineHeight: '1.6', fontWeight: '300' }}>{p.description}</div>}</div>))}<Div /></>)}
      {r?.certifications?.length > 0 && (<><SH>Certifications</SH>{r.certifications.map((c, i) => (<div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}><span style={{ color: '#333' }}>{c.name}{c.issuer && <span style={{ color: '#888' }}> · {c.issuer}</span>}</span><span style={{ color: '#aaa', fontSize: '12px' }}>{c.issueDate}</span></div>))}</>)}
    </div>
  );
};
export default T4;