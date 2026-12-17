import React from 'react';
const inp = { width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px', padding: '9px 12px', fontSize: '13px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' };
const lbl = { display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '12px', color: '#555' };
const EMPTY = { company: '', jobTitle: '', location: '', startDate: '', endDate: '', isCurrent: false, description: '' };
const Step3_Experience = ({ data, onChange }) => {
  const add = () => onChange([...data, { ...EMPTY }]);
  const remove = i => onChange(data.filter((_, idx) => idx !== i));
  const set = (i, k, v) => { const d = [...data]; d[i] = { ...d[i], [k]: v }; onChange(d); };
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1a1a2e', margin: 0 }}>Work Experience</h3>
        <button type="button" onClick={add} style={{ background: '#667eea', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>+ Add Experience</button>
      </div>
      {data.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: '#999', background: '#f8f9ff', borderRadius: '10px', border: '1px dashed #e1e4e8' }}>No experience added yet. Click "+ Add Experience" to start.</div>}
      {data.map((e, i) => (
        <div key={i} style={{ background: '#f8f9ff', borderRadius: '12px', padding: '20px', marginBottom: '16px', border: '1px solid #e8eaf0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px' }}>
            <span style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>Experience {i + 1}</span>
            <button type="button" onClick={() => remove(i)} style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '4px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>Remove</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div><label style={lbl}>Company *</label><input style={inp} value={e.company} onChange={ev => set(i, 'company', ev.target.value)} placeholder="Company Name" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div><label style={lbl}>Job Title *</label><input style={inp} value={e.jobTitle} onChange={ev => set(i, 'jobTitle', ev.target.value)} placeholder="Software Engineer" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div><label style={lbl}>Location</label><input style={inp} value={e.location} onChange={ev => set(i, 'location', ev.target.value)} placeholder="City, Country" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div><label style={lbl}>Start Date</label><input style={inp} value={e.startDate} onChange={ev => set(i, 'startDate', ev.target.value)} placeholder="Jan 2022" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div>
              <label style={lbl}>End Date</label>
              <input style={{ ...inp, opacity: e.isCurrent ? 0.5 : 1 }} value={e.endDate} disabled={e.isCurrent} onChange={ev => set(i, 'endDate', ev.target.value)} placeholder="Dec 2023" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} />
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', cursor: 'pointer', fontSize: '12px', color: '#555' }}>
                <input type="checkbox" checked={e.isCurrent} onChange={ev => { set(i, 'isCurrent', ev.target.checked); if (ev.target.checked) set(i, 'endDate', ''); }} />
                Currently working here
              </label>
            </div>
            <div style={{ gridColumn: '1 / -1' }}><label style={lbl}>Description</label><textarea style={{ ...inp, resize: 'vertical' }} rows="3" value={e.description} onChange={ev => set(i, 'description', ev.target.value)} placeholder="Describe your responsibilities and achievements..." onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
          </div>
        </div>
      ))}
    </div>
  );
};
export default Step3_Experience;