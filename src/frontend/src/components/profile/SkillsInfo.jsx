import React, { useState } from 'react';

const TagInput = ({ label, tags, onAdd, onRemove, placeholder, color = '#667eea' }) => {
 const [input, setInput] = useState('');

 const handleAdd = () => {
 const trimmed = input.trim();
 if (trimmed && !tags.includes(trimmed)) {
 onAdd(trimmed);
 setInput('');
 }
 };

 return (
 <div style={{ marginBottom: '24px' }}>
 <label style={{ display: 'block', fontWeight: '700', marginBottom: '10px', color: '#1a1a2e', fontSize: '15px' }}>
 {label}
 </label>
 <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
 <input
 type="text"
 value={input}
 onChange={(e) => setInput(e.target.value)}
 onKeyDown={(e) => {
 if (e.key === 'Enter') {
 e.preventDefault();
 handleAdd();
 }
 }}
 placeholder={placeholder}
 style={{
 flex: 1,
 border: '2px solid #e1e4e8',
 borderRadius: '8px',
 padding: '10px 14px',
 fontSize: '14px',
 outline: 'none',
 }}
 />
 <button
 type="button"
 onClick={handleAdd}
 style={{
 background: color,
 color: 'white',
 border: 'none',
 padding: '10px 20px',
 borderRadius: '8px',
 cursor: 'pointer',
 fontWeight: '600',
 fontSize: '14px',
 whiteSpace: 'nowrap',
 }}
 >
 + Add
 </button>
 </div>
 {tags.length > 0 && (
 <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
 {tags.map((tag, i) => (
 <span
 key={i}
 style={{
 display: 'inline-flex',
 alignItems: 'center',
 gap: '6px',
 background: `${color}20`,
 color: color,
 border: `1px solid ${color}40`,
 padding: '6px 12px',
 borderRadius: '20px',
 fontSize: '13px',
 fontWeight: '600',
 }}
 >
 {tag}
 <button
 type="button"
 onClick={() => onRemove(i)}
 style={{
 background: 'none',
 border: 'none',
 cursor: 'pointer',
 color: color,
 fontSize: '16px',
 lineHeight: '1',
 padding: '0',
 display: 'flex',
 alignItems: 'center',
 }}
 >
 ×
 </button>
 </span>
 ))}
 </div>
 )}
 </div>
 );
};

const SkillsInfo = ({ onNext, initialValues = {} }) => {
 const [technicalSkills, setTechnicalSkills] = useState(initialValues.technicalSkills || []);
 const [softSkills, setSoftSkills] = useState(initialValues.softSkills || []);
 const [certifications, setCertifications] = useState(initialValues.certifications || []);
 const [toolsKnown, setToolsKnown] = useState(initialValues.toolsKnown || []);
 const [error, setError] = useState('');

 const removeItem = (arr, setArr, index) => setArr(arr.filter((_, i) => i !== index));

 const handleSubmit = () => {
 if (technicalSkills.length === 0) {
 setError('Please add at least one technical skill before continuing.');
 return;
 }
 setError('');
 onNext({ technicalSkills, softSkills, certifications, toolsKnown });
 };

 return (
 <div>
 {error && (
 <div
 style={{
 background: '#ffebee',
 color: '#c62828',
 padding: '10px 14px',
 borderRadius: '8px',
 marginBottom: '16px',
 fontSize: '13px',
 }}
 >
 {error}
 </div>
 )}

 <TagInput
 label="Technical Skills *"
 tags={technicalSkills}
 onAdd={(v) => setTechnicalSkills([...technicalSkills, v])}
 onRemove={(i) => removeItem(technicalSkills, setTechnicalSkills, i)}
 placeholder="e.g., React, Node.js, Python (press Enter or click Add)"
 color="#667eea"
 />

 <TagInput
 label="Soft Skills"
 tags={softSkills}
 onAdd={(v) => setSoftSkills([...softSkills, v])}
 onRemove={(i) => removeItem(softSkills, setSoftSkills, i)}
 placeholder="e.g., Communication, Leadership, Teamwork"
 color="#764ba2"
 />

 <TagInput
 label="Certifications"
 tags={certifications}
 onAdd={(v) => setCertifications([...certifications, v])}
 onRemove={(i) => removeItem(certifications, setCertifications, i)}
 placeholder="e.g., AWS Certified, Google Analytics"
 color="#ff6b6b"
 />

 <TagInput
 label="Tools Known"
 tags={toolsKnown}
 onAdd={(v) => setToolsKnown([...toolsKnown, v])}
 onRemove={(i) => removeItem(toolsKnown, setToolsKnown, i)}
 placeholder="e.g., VS Code, Figma, Postman, Git"
 color="#28a745"
 />

 <button
 type="button"
 onClick={handleSubmit}
 style={{
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white',
 border: 'none',
 padding: '12px 32px',
 borderRadius: '8px',
 fontWeight: '700',
 fontSize: '15px',
 cursor: 'pointer',
 marginTop: '8px',
 }}
 >
 Continue →
 </button>
 </div>
 );
};

export default SkillsInfo;
