import React from 'react';
const sidebar = { background: '#2d3748', color: 'white', padding: '32px 20px', width: '30%', minHeight: '297mm', boxSizing: 'border-box', flexShrink: 0 };
const main = { padding: '32px 28px', flex: 1, background: 'white', minHeight: '297mm', boxSizing: 'border-box' };
const sH = { fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1.5px', color: '#a0aec0', borderBottom: '1px solid #4a5568', paddingBottom: '6px', marginBottom: '12px', marginTop: '20px' };
const mH = { fontSize: '13px', fontWeight: '700', color: '#2d3748', textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '2px solid #e2e8f0', paddingBottom: '4px', marginBottom: '12px', marginTop: '20px' };
const T2 = ({ resumeData: r }) => {
  const p = r?.personalInfo || {};
  const levelPct = { Beginner: 25, Intermediate: 50, Advanced: 75, Expert: 100 };
  return (
    <div style={{ display: 'flex', fontFamily: "'Arial', sans-serif", background: 'white', minHeight: '297mm' }}>
      <div style={sidebar}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#4a5568', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', color: '#a0aec0' }}>👤</div>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ fontWeight: '700', fontSize: '16px', color: 'white', marginBottom: '4px' }}>{p.fullName || 'Your Name'}</div>
        </div>
        <div style={sH}>Contact</div>
        {p.email    && <div style={{ fontSize: '11px', color: '#cbd5e0', marginBottom: '6px', wordBreak: 'break-all' }}>{p.email}</div>}
        {p.phone    && <div style={{ fontSize: '11px', color: '#cbd5e0', marginBottom: '6px' }}>{p.phone}</div>}
        {p.location && <div style={{ fontSize: '11px', color: '#cbd5e0', marginBottom: '6px' }}>{p.location}</div>}
        {p.linkedIn && <div style={{ fontSize: '11px', color: '#90cdf4', marginBottom: '6px', wordBreak: 'break-all' }}>{p.linkedIn}</div>}
        {p.github   && <div style={{ fontSize: '11px', color: '#90cdf4', marginBottom: '6px', wordBreak: 'break-all' }}>{p.github}</div>}
        {r?.skills?.length > 0 && (<><div style={sH}>Skills</div>{r.skills.map((s, i) => (<div key={i} style={{ marginBottom: '8px' }}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#e2e8f0', marginBottom: '3px' }}><span>{s.name}</span><span>{s.level}</span></div><div style={{ background: '#4a5568', borderRadius: '4px', height: '5px' }}><div style={{ background: '#63b3ed', height: '5px', borderRadius: '4px', width: `${levelPct[s.level] || 50}%` }} /></div></div>))}</>)}
        {r?.certifications?.length > 0 && (<><div style={sH}>Certifications</div>{r.certifications.map((c, i) => (<div key={i} style={{ marginBottom: '8px' }}><div style={{ fontSize: '11px', fontWeight: '600', color: 'white' }}>{c.name}</div><div style={{ fontSize: '10px', color: '#a0aec0' }}>{c.issuer} {c.issueDate && `· ${c.issueDate}`}</div></div>))}</>)}
      </div>
      <div style={main}>
        {p.summary && (<><div style={mH}>Summary</div><p style={{ fontSize: '13px', lineHeight: '1.7', color: '#4a5568', marginBottom: '8px' }}>{p.summary}</p></>)}
        {r?.experience?.length > 0 && (<><div style={mH}>Experience</div>{r.experience.map((e, i) => (<div key={i} style={{ marginBottom: '14px' }}><div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}><span style={{ fontWeight: '700', color: '#2d3748', fontSize: '14px' }}>{e.jobTitle}</span><span style={{ color: '#718096', fontSize: '12px' }}>{e.startDate}{e.startDate && ' – '}{e.isCurrent ? 'Present' : e.endDate}</span></div><div style={{ color: '#4a5568', fontSize: '13px', marginBottom: '4px' }}>{e.company}{e.location && `, ${e.location}`}</div>{e.description && <div style={{ color: '#718096', fontSize: '12px', lineHeight: '1.6' }}>{e.description}</div>}</div>))}</>)}
        {r?.education?.length > 0 && (<><div style={mH}>Education</div>{r.education.map((e, i) => (<div key={i} style={{ marginBottom: '12px' }}><div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}><span style={{ fontWeight: '700', color: '#2d3748', fontSize: '14px' }}>{e.degree}{e.fieldOfStudy && ` in ${e.fieldOfStudy}`}</span><span style={{ color: '#718096', fontSize: '12px' }}>{e.startYear}{e.startYear && ' – '}{e.endYear}</span></div><div style={{ color: '#4a5568', fontSize: '13px' }}>{e.institution}</div>{e.grade && <div style={{ color: '#718096', fontSize: '12px' }}>Grade: {e.grade}</div>}</div>))}</>)}
        {r?.projects?.length > 0 && (<><div style={mH}>Projects</div>{r.projects.map((p, i) => (<div key={i} style={{ marginBottom: '12px', background: '#f7fafc', borderRadius: '8px', padding: '10px 14px' }}><div style={{ fontWeight: '700', color: '#2d3748', fontSize: '13px', marginBottom: '4px' }}>{p.title}</div>{p.techStack && <div style={{ fontSize: '11px', color: '#667eea', marginBottom: '4px' }}>{p.techStack}</div>}{p.description && <div style={{ fontSize: '12px', color: '#718096', lineHeight: '1.5' }}>{p.description}</div>}</div>))}</>)}
      </div>
    </div>
  );
};
export default T2;