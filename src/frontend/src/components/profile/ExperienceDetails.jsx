import React, { useState } from 'react';

const experienceTypes = ['None', 'Internship', 'Full-time', 'Part-time', 'Freelance'];

const emptyExp = {
 type: 'None',
 companyName: '',
 duration: '',
 role: '',
 responsibilities: '',
};

const ExperienceDetails = ({ onNext, initialValues = {} }) => {
 const [experiences, setExperiences] = useState(initialValues.experience || []);
 const [newExp, setNewExp] = useState({ ...emptyExp });
 const [errors, setErrors] = useState({});
 const [showForm, setShowForm] = useState(false);

 const validate = (exp) => {
 const errs = {};
 if (exp.type !== 'None') {
 if (!exp.companyName.trim()) errs.companyName = 'Company name is required';
 if (!exp.role.trim()) errs.role = 'Role is required';
 if (!exp.duration.trim()) errs.duration = 'Duration is required';
 }
 return errs;
 };

 const addExperience = () => {
 const errs = validate(newExp);
 if (Object.keys(errs).length > 0) {
 setErrors(errs);
 return;
 }
 setExperiences([...experiences, { ...newExp }]);
 setNewExp({ ...emptyExp });
 setErrors({});
 setShowForm(false);
 };

 const removeExperience = (index) => {
 setExperiences(experiences.filter((_, i) => i !== index));
 };

 const handleSubmit = () => {
 onNext({ experience: experiences });
 };

 const inputStyle = (field) => ({
 width: '100%',
 border: `2px solid ${errors[field] ? '#ff4444' : '#e1e4e8'}`,
 borderRadius: '8px',
 padding: '10px 14px',
 fontSize: '14px',
 outline: 'none',
 });

 return (
 <div>
 <div style={{ marginBottom: '20px' }}>
 <p style={{ color: '#666', fontSize: '14px', marginBottom: '16px' }}>
 Add your work experience, internships, or freelance projects. You can skip this step if you have no experience.
 </p>

 {!showForm && (
 <button
 type="button"
 onClick={() => setShowForm(true)}
 style={{
 background: '#ff6b6b',
 color: 'white',
 border: 'none',
 padding: '10px 24px',
 borderRadius: '8px',
 fontWeight: '600',
 cursor: 'pointer',
 fontSize: '14px',
 }}
 >
 + Add Experience
 </button>
 )}
 </div>

 {showForm && (
 <div
 style={{
 background: '#f8f9ff',
 padding: '24px',
 borderRadius: '12px',
 marginBottom: '24px',
 border: '1px solid #e8eaf0',
 }}
 >
 <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '20px', color: '#1a1a2e' }}>
 Add Experience
 </h3>

 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
 <div className="form-group" style={{ marginBottom: '0' }}>
 <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px' }}>
 Experience Type *
 </label>
 <select
 value={newExp.type}
 onChange={(e) => setNewExp({ ...newExp, type: e.target.value })}
 style={inputStyle('type')}
 >
 {experienceTypes.map((t) => (
 <option key={t} value={t}>{t}</option>
 ))}
 </select>
 </div>

 {newExp.type !== 'None' && (
 <>
 <div className="form-group" style={{ marginBottom: '0' }}>
 <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px' }}>
 Company Name *
 </label>
 <input
 type="text"
 value={newExp.companyName}
 onChange={(e) => setNewExp({ ...newExp, companyName: e.target.value })}
 placeholder="Company or organization name"
 style={inputStyle('companyName')}
 />
 {errors.companyName && <div className="error-text">{errors.companyName}</div>}
 </div>

 <div className="form-group" style={{ marginBottom: '0' }}>
 <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px' }}>
 Role / Position *
 </label>
 <input
 type="text"
 value={newExp.role}
 onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
 placeholder="e.g., Software Developer Intern"
 style={inputStyle('role')}
 />
 {errors.role && <div className="error-text">{errors.role}</div>}
 </div>

 <div className="form-group" style={{ marginBottom: '0' }}>
 <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px' }}>
 Duration *
 </label>
 <input
 type="text"
 value={newExp.duration}
 onChange={(e) => setNewExp({ ...newExp, duration: e.target.value })}
 placeholder="e.g., 6 months, Jan 2023 - Jun 2023"
 style={inputStyle('duration')}
 />
 {errors.duration && <div className="error-text">{errors.duration}</div>}
 </div>
 </>
 )}
 </div>

 {newExp.type !== 'None' && (
 <div className="form-group" style={{ marginTop: '16px', marginBottom: '0' }}>
 <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px' }}>
 Responsibilities / Description
 </label>
 <textarea
 value={newExp.responsibilities}
 onChange={(e) => setNewExp({ ...newExp, responsibilities: e.target.value })}
 placeholder="Describe your key responsibilities and achievements"
 rows="3"
 style={{
 width: '100%',
 border: '2px solid #e1e4e8',
 borderRadius: '8px',
 padding: '10px 14px',
 fontSize: '14px',
 outline: 'none',
 resize: 'vertical',
 }}
 />
 </div>
 )}

 <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
 <button
 type="button"
 onClick={addExperience}
 style={{
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white',
 border: 'none',
 padding: '10px 24px',
 borderRadius: '8px',
 fontWeight: '600',
 cursor: 'pointer',
 fontSize: '14px',
 }}
 >
 Save Experience
 </button>
 <button
 type="button"
 onClick={() => {
 setShowForm(false);
 setNewExp({ ...emptyExp });
 setErrors({});
 }}
 style={{
 background: '#e1e4e8',
 color: '#333',
 border: 'none',
 padding: '10px 24px',
 borderRadius: '8px',
 fontWeight: '600',
 cursor: 'pointer',
 fontSize: '14px',
 }}
 >
 Cancel
 </button>
 </div>
 </div>
 )}

 {/* Experience List */}
 {experiences.length > 0 && (
 <div style={{ marginBottom: '24px' }}>
 <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: '#1a1a2e' }}>
 Experience History ({experiences.length})
 </h3>
 {experiences.map((exp, index) => (
 <div
 key={index}
 style={{
 background: 'white',
 border: '1px solid #e8eaf0',
 padding: '16px 20px',
 borderRadius: '10px',
 marginBottom: '12px',
 display: 'flex',
 justifyContent: 'space-between',
 alignItems: 'flex-start',
 }}
 >
 <div>
 <div style={{ fontWeight: '700', color: '#1a1a2e', marginBottom: '4px' }}>
 {exp.type === 'None' ? 'No Experience' : `${exp.role} — ${exp.type}`}
 </div>
 {exp.type !== 'None' && (
 <>
 <div style={{ color: '#667eea', fontSize: '14px', marginBottom: '4px' }}>
 {exp.companyName}
 </div>
 <div style={{ color: '#999', fontSize: '13px' }}>
 Duration: {exp.duration}
 </div>
 {exp.responsibilities && (
 <div style={{ color: '#666', fontSize: '13px', marginTop: '6px', lineHeight: '1.5' }}>
 {exp.responsibilities}
 </div>
 )}
 </>
 )}
 </div>
 <button
 type="button"
 onClick={() => removeExperience(index)}
 style={{
 background: '#ffebee',
 color: '#c62828',
 border: 'none',
 padding: '6px 14px',
 borderRadius: '6px',
 cursor: 'pointer',
 fontSize: '13px',
 fontWeight: '600',
 flexShrink: 0,
 marginLeft: '12px',
 }}
 >
 Remove
 </button>
 </div>
 ))}
 </div>
 )}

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
 }}
 >
 Continue →
 </button>
 </div>
 );
};

export default ExperienceDetails;
