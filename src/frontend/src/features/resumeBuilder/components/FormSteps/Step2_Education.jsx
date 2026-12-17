import React from 'react';
const inp = { width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px', padding: '9px 12px', fontSize: '13px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' };
const lbl = { display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '12px', color: '#555' };
const EMPTY = { institution: '', degree: '', fieldOfStudy: '', startYear: '', endYear: '', grade: '', description: '' };
const Step2_Education = ({ data, onChange }) => {
  const add = () => onChange([...data, { ...EMPTY }]);
  const remove = i => onChange(data.filter((_, idx) => idx !== i));
  const set = (i, k, v) => { const d = [...data]; d[i] = { ...d[i], [k]: v }; onChange(d); };
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1a1a2e', margin: 0 }}>Education</h3>
        <button type="button" onClick={add} style={{ background: '#667eea', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>+ Add Education</button>
      </div>
      {data.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: '#999', background: '#f8f9ff', borderRadius: '10px', border: '1px dashed #e1e4e8' }}>No education added yet. Click "+ Add Education" to start.</div>}
      {data.map((e, i) => (
        <div key={i} style={{ background: '#f8f9ff', borderRadius: '12px', padding: '20px', marginBottom: '16px', border: '1px solid #e8eaf0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px' }}>
            <span style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>Education {i + 1}</span>
            <button type="button" onClick={() => remove(i)} style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '4px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>Remove</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ gridColumn: '1 / -1' }}><label style={lbl}>Institution *</label><input style={inp} value={e.institution} onChange={ev => set(i, 'institution', ev.target.value)} placeholder="University / College Name" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div><label style={lbl}>Degree *</label><input style={inp} value={e.degree} onChange={ev => set(i, 'degree', ev.target.value)} placeholder="B.Tech / B.Sc / MBA" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div><label style={lbl}>Field of Study *</label><input style={inp} value={e.fieldOfStudy} onChange={ev => set(i, 'fieldOfStudy', ev.target.value)} placeholder="Computer Science" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div><label style={lbl}>Start Year</label><input style={inp} value={e.startYear} onChange={ev => set(i, 'startYear', ev.target.value)} placeholder="2020" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div><label style={lbl}>End Year</label><input style={inp} value={e.endYear} onChange={ev => set(i, 'endYear', ev.target.value)} placeholder="2024 or Present" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div><label style={lbl}>Grade / GPA</label><input style={inp} value={e.grade} onChange={ev => set(i, 'grade', ev.target.value)} placeholder="8.5 CGPA / 85%" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div style={{ gridColumn: '1 / -1' }}><label style={lbl}>Description</label><textarea style={{ ...inp, resize: 'vertical' }} rows="2" value={e.description} onChange={ev => set(i, 'description', ev.target.value)} placeholder="Relevant coursework, achievements..." onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
          </div>
        </div>
      ))}
    </div>
  );
};
export default Step2_Education;