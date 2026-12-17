import React, { useState } from 'react';
const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const LEVEL_COLORS = { Beginner: '#ffc107', Intermediate: '#17a2b8', Advanced: '#667eea', Expert: '#28a745' };
const Step4_Skills = ({ data, onChange }) => {
  const [name, setName] = useState('');
  const [level, setLevel] = useState('Intermediate');
  const add = () => {
    const t = name.trim();
    if (!t) return;
    if (data.find(s => s.name.toLowerCase() === t.toLowerCase())) return;
    onChange([...data, { name: t, level }]);
    setName('');
  };
  const remove = i => onChange(data.filter((_, idx) => idx !== i));
  const inp = { border: '2px solid #e1e4e8', borderRadius: '8px', padding: '9px 12px', fontSize: '13px', outline: 'none', fontFamily: 'inherit' };
  return (
    <div>
      <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1a1a2e', marginBottom: '20px' }}>Skills</h3>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <input style={{ ...inp, flex: 1, minWidth: '160px' }} value={name} onChange={e => setName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} placeholder="Skill name (e.g., React.js)" onFocus={e => e.target.style.borderColor='#667eea'} onBlur={e => e.target.style.borderColor='#e1e4e8'} />
        <select style={{ ...inp, cursor: 'pointer' }} value={level} onChange={e => setLevel(e.target.value)}>
          {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        <button type="button" onClick={add} style={{ background: '#667eea', color: 'white', border: 'none', padding: '9px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '13px', whiteSpace: 'nowrap' }}>+ Add Skill</button>
      </div>
      {data.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: '#999', background: '#f8f9ff', borderRadius: '10px', border: '1px dashed #e1e4e8' }}>No skills added yet. Type a skill name and click "+ Add Skill".</div>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        {data.map((s, i) => {
          const c = LEVEL_COLORS[s.level] || '#667eea';
          return (
            <div key={i} style={{ background: `${c}18`, border: `1.5px solid ${c}60`, borderRadius: '20px', padding: '6px 14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontWeight: '700', color: c, fontSize: '13px' }}>{s.name}</span>
              <span style={{ background: c, color: 'white', borderRadius: '8px', padding: '1px 7px', fontSize: '10px', fontWeight: '700' }}>{s.level}</span>
              <button type="button" onClick={() => remove(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#c62828', fontSize: '16px', lineHeight: 1, padding: 0, marginLeft: '2px' }}>x</button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default Step4_Skills;