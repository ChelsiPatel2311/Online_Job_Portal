import React from 'react';
const S = { page: { fontFamily: "'Georgia', serif", color: '#222', background: 'white', padding: '40px 48px', minHeight: '297mm', boxSizing: 'border-box' }, name: { fontSize: '28px', fontWeight: '700', color: '#1a237e', textAlign: 'center', marginBottom: '4px', letterSpacing: '1px' }, contact: { display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '16px', fontSize: '12px', color: '#555', marginBottom: '20px' }, sectionTitle: { fontSize: '13px', fontWeight: '700', color: '#1a237e', textTransform: 'uppercase', letterSpacing: '1.5px', borderBottom: '2px solid #1a237e', paddingBottom: '4px', marginBottom: '12px', marginTop: '20px' }, item: { marginBottom: '12px' }, itemHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap' }, itemTitle: { fontWeight: '700', fontSize: '14px', color: '#1a237e' }, itemSub: { color: '#555', fontSize: '13px' }, itemDate: { color: '#888', fontSize: '12px', whiteSpace: 'nowrap' }, bullet: { color: '#444', fontSize: '13px', lineHeight: '1.6', marginTop: '4px' }, tag: { display: 'inline-block', background: '#e8eaf6', color: '#1a237e', borderRadius: '4px', padding: '2px 8px', fontSize: '11px', marginRight: '6px', marginBottom: '4px' }, divider: { border: 'none', borderTop: '1px solid #e0e0e0', margin: '16px 0' } };
const T1 = ({ resumeData: r }) => {
  const p = r?.personalInfo || {};
  return (
    <div style={S.page}>
      <div style={S.name}>{p.fullName || 'Your Name'}</div>
      <div style={S.contact}>
        {p.email    && <span>{p.email}</span>}
        {p.phone    && <span>{p.phone}</span>}
        {p.location && <span>{p.location}</span>}
        {p.linkedIn && <span>{p.linkedIn}</span>}
        {p.github   && <span>{p.github}</span>}
        {p.portfolio&& <span>{p.portfolio}</span>}
      </div>
      <hr style={S.divider} />
      {p.summary && (<><div style={S.sectionTitle}>Professional Summary</div><p style={{ fontSize: '13px', lineHeight: '1.7', color: '#444' }}>{p.summary}</p></>)}
      {r?.experience?.length > 0 && (<><div style={S.sectionTitle}>Experience</div>{r.experience.map((e, i) => (<div key={i} style={S.item}><div style={S.itemHeader}><span style={S.itemTitle}>{e.jobTitle}</span><span style={S.itemDate}>{e.startDate}{e.startDate && ' – '}{e.isCurrent ? 'Present' : e.endDate}</span></div><div style={S.itemSub}>{e.company}{e.location && `, ${e.location}`}</div>{e.description && <div style={S.bullet}>{e.description}</div>}</div>))}</>)}
      {r?.education?.length > 0 && (<><div style={S.sectionTitle}>Education</div>{r.education.map((e, i) => (<div key={i} style={S.item}><div style={S.itemHeader}><span style={S.itemTitle}>{e.degree}{e.fieldOfStudy && ` in ${e.fieldOfStudy}`}</span><span style={S.itemDate}>{e.startYear}{e.startYear && ' – '}{e.endYear}</span></div><div style={S.itemSub}>{e.institution}</div>{e.grade && <div style={{ fontSize: '12px', color: '#888' }}>Grade: {e.grade}</div>}</div>))}</>)}
      {r?.skills?.length > 0 && (<><div style={S.sectionTitle}>Skills</div><div>{r.skills.map((s, i) => <span key={i} style={S.tag}>{s.name}{s.level && ` (${s.level})`}</span>)}</div></>)}
      {r?.projects?.length > 0 && (<><div style={S.sectionTitle}>Projects</div>{r.projects.map((p, i) => (<div key={i} style={S.item}><div style={S.itemTitle}>{p.title}</div>{p.techStack && <div style={{ fontSize: '12px', color: '#667eea', marginBottom: '2px' }}>{p.techStack}</div>}{p.description && <div style={S.bullet}>{p.description}</div>}{(p.liveUrl || p.repoUrl) && <div style={{ fontSize: '12px', color: '#1a237e', marginTop: '2px' }}>{p.liveUrl && <span>Live: {p.liveUrl}  </span>}{p.repoUrl && <span>Repo: {p.repoUrl}</span>}</div>}</div>))}</>)}
      {r?.certifications?.length > 0 && (<><div style={S.sectionTitle}>Certifications</div>{r.certifications.map((c, i) => (<div key={i} style={{ ...S.item, display: 'flex', justifyContent: 'space-between' }}><div><span style={S.itemTitle}>{c.name}</span>{c.issuer && <span style={{ color: '#555', fontSize: '13px' }}> — {c.issuer}</span>}</div><span style={S.itemDate}>{c.issueDate}</span></div>))}</>)}
    </div>
  );
};
export default T1;