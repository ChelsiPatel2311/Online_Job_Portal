import React from 'react';
const inp = { width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' };
const lbl = { display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '13px', color: '#444' };
const Step1_PersonalInfo = ({ data, onChange }) => {
  const set = (k, v) => onChange({ ...data, [k]: v });
  return (
    <div>
      <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1a1a2e', marginBottom: '20px' }}>Personal Information</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div><label style={lbl}>Full Name *</label><input style={inp} value={data.fullName || ''} onChange={e => set('fullName', e.target.value)} placeholder="John Doe" onFocus={e => e.target.style.borderColor='#667eea'} onBlur={e => e.target.style.borderColor='#e1e4e8'} /></div>
        <div><label style={lbl}>Email *</label><input style={inp} type="email" value={data.email || ''} onChange={e => set('email', e.target.value)} placeholder="john@example.com" onFocus={e => e.target.style.borderColor='#667eea'} onBlur={e => e.target.style.borderColor='#e1e4e8'} /></div>
        <div><label style={lbl}>Phone *</label><input style={inp} value={data.phone || ''} onChange={e => set('phone', e.target.value)} placeholder="+91 9876543210" onFocus={e => e.target.style.borderColor='#667eea'} onBlur={e => e.target.style.borderColor='#e1e4e8'} /></div>
        <div><label style={lbl}>Location *</label><input style={inp} value={data.location || ''} onChange={e => set('location', e.target.value)} placeholder="City, State, Country" onFocus={e => e.target.style.borderColor='#667eea'} onBlur={e => e.target.style.borderColor='#e1e4e8'} /></div>
        <div><label style={lbl}>LinkedIn URL</label><input style={inp} value={data.linkedIn || ''} onChange={e => set('linkedIn', e.target.value)} placeholder="linkedin.com/in/johndoe" onFocus={e => e.target.style.borderColor='#667eea'} onBlur={e => e.target.style.borderColor='#e1e4e8'} /></div>
        <div><label style={lbl}>GitHub URL</label><input style={inp} value={data.github || ''} onChange={e => set('github', e.target.value)} placeholder="github.com/johndoe" onFocus={e => e.target.style.borderColor='#667eea'} onBlur={e => e.target.style.borderColor='#e1e4e8'} /></div>
        <div style={{ gridColumn: '1 / -1' }}><label style={lbl}>Portfolio URL</label><input style={inp} value={data.portfolio || ''} onChange={e => set('portfolio', e.target.value)} placeholder="https://johndoe.dev" onFocus={e => e.target.style.borderColor='#667eea'} onBlur={e => e.target.style.borderColor='#e1e4e8'} /></div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={lbl}>Professional Summary <span style={{ color: '#999', fontWeight: '400' }}>({(data.summary || '').length}/500)</span></label>
          <textarea style={{ ...inp, resize: 'vertical', minHeight: '100px' }} value={data.summary || ''} onChange={e => { if (e.target.value.length <= 500) set('summary', e.target.value); }} placeholder="A brief professional summary about yourself..." onFocus={e => e.target.style.borderColor='#667eea'} onBlur={e => e.target.style.borderColor='#e1e4e8'} />
        </div>
      </div>
    </div>
  );
};
export default Step1_PersonalInfo;