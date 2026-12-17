import React from 'react';
const inp = { width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px', padding: '9px 12px', fontSize: '13px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' };
const lbl = { display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '12px', color: '#555' };
const EMPTY = { title: '', description: '', techStack: '', liveUrl: '', repoUrl: '' };
const Step5_Projects = ({ data, onChange }) => {
  const add = () => onChange([...data, { ...EMPTY }]);
  const remove = i => onChange(data.filter((_, idx) => idx !== i));
  const set = (i, k, v) => { const d = [...data]; d[i] = { ...d[i], [k]: v }; onChange(d); };
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1a1a2e', margin: 0 }}>Projects</h3>
        <button type="button" onClick={add} style={{ background: '#667eea', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>+ Add Project</button>
      </div>
      {data.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: '#999', background: '#f8f9ff', borderRadius: '10px', border: '1px dashed #e1e4e8' }}>No projects added yet. Click "+ Add Project" to start.</div>}
      {data.map((p, i) => (
        <div key={i} style={{ background: '#f8f9ff', borderRadius: '12px', padding: '20px', marginBottom: '16px', border: '1px solid #e8eaf0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px' }}>
            <span style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>Project {i + 1}</span>
            <button type="button" onClick={() => remove(i)} style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '4px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>Remove</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ gridColumn: '1 / -1' }}><label style={lbl}>Project Title *</label><input style={inp} value={p.title} onChange={ev => set(i, 'title', ev.target.value)} placeholder="My Awesome Project" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div style={{ gridColumn: '1 / -1' }}><label style={lbl}>Description *</label><textarea style={{ ...inp, resize: 'vertical' }} rows="2" value={p.description} onChange={ev => set(i, 'description', ev.target.value)} placeholder="What does this project do?" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div style={{ gridColumn: '1 / -1' }}><label style={lbl}>Tech Stack</label><input style={inp} value={p.techStack} onChange={ev => set(i, 'techStack', ev.target.value)} placeholder="React, Node.js, MongoDB" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div><label style={lbl}>Live URL</label><input style={inp} value={p.liveUrl} onChange={ev => set(i, 'liveUrl', ev.target.value)} placeholder="https://myproject.com" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div><label style={lbl}>GitHub / Repo URL</label><input style={inp} value={p.repoUrl} onChange={ev => set(i, 'repoUrl', ev.target.value)} placeholder="https://github.com/..." onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
          </div>
        </div>
      ))}
    </div>
  );
};
export default Step5_Projects;