import React from 'react';
const inp = { width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px', padding: '9px 12px', fontSize: '13px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' };
const lbl = { display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '12px', color: '#555' };
const EMPTY = { name: '', issuer: '', issueDate: '', expiryDate: '', credentialUrl: '', noExpiry: false };
const Step6_Certifications = ({ data, onChange }) => {
  const add = () => onChange([...data, { ...EMPTY }]);
  const remove = i => onChange(data.filter((_, idx) => idx !== i));
  const set = (i, k, v) => { const d = [...data]; d[i] = { ...d[i], [k]: v }; onChange(d); };
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1a1a2e', margin: 0 }}>Certifications</h3>
        <button type="button" onClick={add} style={{ background: '#667eea', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>+ Add Certification</button>
      </div>
      {data.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: '#999', background: '#f8f9ff', borderRadius: '10px', border: '1px dashed #e1e4e8' }}>No certifications added yet. Click "+ Add Certification" to start.</div>}
      {data.map((c, i) => (
        <div key={i} style={{ background: '#f8f9ff', borderRadius: '12px', padding: '20px', marginBottom: '16px', border: '1px solid #e8eaf0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px' }}>
            <span style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px' }}>Certification {i + 1}</span>
            <button type="button" onClick={() => remove(i)} style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '4px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>Remove</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div><label style={lbl}>Certificate Name *</label><input style={inp} value={c.name} onChange={ev => set(i, 'name', ev.target.value)} placeholder="AWS Certified Developer" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div><label style={lbl}>Issuer *</label><input style={inp} value={c.issuer} onChange={ev => set(i, 'issuer', ev.target.value)} placeholder="Amazon Web Services" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div><label style={lbl}>Issue Date</label><input style={inp} value={c.issueDate} onChange={ev => set(i, 'issueDate', ev.target.value)} placeholder="Jan 2024" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
            <div>
              <label style={lbl}>Expiry Date</label>
              <input style={{ ...inp, opacity: c.noExpiry ? 0.5 : 1 }} value={c.expiryDate} disabled={c.noExpiry} onChange={ev => set(i, 'expiryDate', ev.target.value)} placeholder="Jan 2027" onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} />
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', cursor: 'pointer', fontSize: '12px', color: '#555' }}>
                <input type="checkbox" checked={c.noExpiry || false} onChange={ev => { set(i, 'noExpiry', ev.target.checked); if (ev.target.checked) set(i, 'expiryDate', ''); }} />
                No Expiry
              </label>
            </div>
            <div style={{ gridColumn: '1 / -1' }}><label style={lbl}>Credential URL</label><input style={inp} value={c.credentialUrl} onChange={ev => set(i, 'credentialUrl', ev.target.value)} placeholder="https://credential.net/..." onFocus={ev => ev.target.style.borderColor='#667eea'} onBlur={ev => ev.target.style.borderColor='#e1e4e8'} /></div>
          </div>
        </div>
      ))}
    </div>
  );
};
export default Step6_Certifications;