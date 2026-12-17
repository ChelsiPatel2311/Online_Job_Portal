import React from 'react';
import { useForm } from '../../hooks/useForm';
import { validateRequired, validatePhone } from '../../utils/validators';
import PhoneInput from '../common/PhoneInput';
import { useAuth } from '../../hooks/useAuth';

const validationSchema = {
 contactNumber: [validateRequired, validatePhone],
 gender: [validateRequired],
 city: [validateRequired],
 state: [validateRequired],
};

const PersonalDetails = ({ onNext, initialValues = {} }) => {
 const { userRole, user } = useAuth();
 const isStudent = userRole === 'student';

 const { values, errors, touched, handleChange, handleBlur, handleSubmit } = useForm(
 {
 fullName: initialValues.fullName || user?.fullName || '',
 email: initialValues.email || user?.email || '',
 contactNumber: initialValues.contactNumber || '',
 gender: initialValues.gender || '',
 city: initialValues.city || '',
 state: initialValues.state || '',
 country: initialValues.country || 'India',
 languagesKnown: initialValues.languagesKnown || '',
 achievements: initialValues.achievements || '',
 workStatus: initialValues.workStatus || 'Fresher',
 // Student-only fields
 collegeName: initialValues.collegeName || '',
 studentID: initialValues.studentID || '',
 enrollmentNo: initialValues.enrollmentNo || '',
 course: initialValues.course || '',
 branch: initialValues.branch || '',
 yearOfStudy: initialValues.yearOfStudy || '1',
 cgpa: initialValues.cgpa || '',
 },
 validationSchema,
 (formValues) => onNext(formValues)
 );

 const inputStyle = (hasErr) => ({
 width: '100%',
 border: `2px solid ${hasErr ? '#ff4444' : '#e1e4e8'}`,
 borderRadius: '8px',
 padding: '10px 14px',
 fontSize: '14px',
 outline: 'none',
 transition: 'border-color 0.2s',
 fontFamily: 'inherit',
 });

 return (
 <form onSubmit={handleSubmit}>

 {/* ── Row 1: Contact + Gender ── */}
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
 <PhoneInput
 name="contactNumber"
 value={values.contactNumber}
 onChange={handleChange}
 onBlur={handleBlur}
 error={errors.contactNumber}
 touched={touched.contactNumber}
 label="Contact Number *"
 placeholder="10-digit mobile number"
 />

 <div className="form-group">
 <label>Gender *</label>
 <select
 name="gender"
 value={values.gender}
 onChange={handleChange}
 onBlur={handleBlur}
 style={{ borderColor: touched.gender && errors.gender ? '#ff4444' : '' }}
 >
 <option value="">Select Gender</option>
 <option value="Male">Male</option>
 <option value="Female">Female</option>
 <option value="Other">Other</option>
 </select>
 {touched.gender && errors.gender && <div className="error-text">{errors.gender}</div>}
 </div>
 </div>

 {/* ── Row 2: City + State + Country ── */}
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
 <div className="form-group">
 <label>City *</label>
 <input type="text" name="city" value={values.city}
 onChange={handleChange} onBlur={handleBlur} placeholder="Your city"
 style={{ borderColor: touched.city && errors.city ? '#ff4444' : '' }} />
 {touched.city && errors.city && <div className="error-text">{errors.city}</div>}
 </div>

 <div className="form-group">
 <label>State *</label>
 <input type="text" name="state" value={values.state}
 onChange={handleChange} onBlur={handleBlur} placeholder="Your state"
 style={{ borderColor: touched.state && errors.state ? '#ff4444' : '' }} />
 {touched.state && errors.state && <div className="error-text">{errors.state}</div>}
 </div>

 <div className="form-group">
 <label>Country</label>
 <input type="text" name="country" value={values.country}
 onChange={handleChange} placeholder="Country" />
 </div>
 </div>

 {/* ── Row 3: Work Status + Languages ── */}
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
 <div className="form-group">
 <label>Work Status</label>
 <select name="workStatus" value={values.workStatus} onChange={handleChange}>
 <option value="Fresher">Fresher</option>
 <option value="Experienced">Experienced</option>
 </select>
 </div>

 <div className="form-group">
 <label>Languages Known</label>
 <input type="text" name="languagesKnown" value={values.languagesKnown}
 onChange={handleChange} placeholder="e.g., English, Hindi, Gujarati" />
 </div>
 </div>

 {/* ── Student-only fields ── */}
 {isStudent && (
 <div style={{
 background: '#f0f4ff',
 border: '1px solid #c5cae9',
 borderRadius: '12px',
 padding: '20px',
 marginBottom: '20px',
 }}>
 <h3 style={{
 fontSize: '15px', fontWeight: '700',
 color: '#3949ab', marginBottom: '16px',
 }}>
 Student Information
 </h3>

 {/* College + Course */}
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
 <div className="form-group" style={{ marginBottom: 0 }}>
 <label style={{ fontWeight: '600', fontSize: '13px' }}>College Name *</label>
 <input type="text" name="collegeName" value={values.collegeName}
 onChange={handleChange} placeholder="e.g., SRIMCA, Uka Tarsadia University"
 style={inputStyle(false)} />
 </div>
 <div className="form-group" style={{ marginBottom: 0 }}>
 <label style={{ fontWeight: '600', fontSize: '13px' }}>Course *</label>
 <input type="text" name="course" value={values.course}
 onChange={handleChange} placeholder="e.g., MCA, B.Tech, BCA"
 style={inputStyle(false)} />
 </div>
 </div>

 {/* Branch + Year of Study */}
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
 <div className="form-group" style={{ marginBottom: 0 }}>
 <label style={{ fontWeight: '600', fontSize: '13px' }}>Branch / Specialization *</label>
 <input type="text" name="branch" value={values.branch}
 onChange={handleChange} placeholder="e.g., Computer Science, IT"
 style={inputStyle(false)} />
 </div>
 <div className="form-group" style={{ marginBottom: 0 }}>
 <label style={{ fontWeight: '600', fontSize: '13px' }}>Year of Study *</label>
 <select name="yearOfStudy" value={values.yearOfStudy}
 onChange={handleChange} style={inputStyle(false)}>
 <option value="1">1st Year</option>
 <option value="2">2nd Year</option>
 <option value="3">3rd Year</option>
 <option value="4">4th Year</option>
 </select>
 </div>
 </div>

 {/* Student ID + Enrollment No + CGPA */}
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
 <div className="form-group" style={{ marginBottom: 0 }}>
 <label style={{ fontWeight: '600', fontSize: '13px' }}>Student ID *</label>
 <input type="text" name="studentID" value={values.studentID}
 onChange={handleChange} placeholder="e.g., STU2024001"
 style={inputStyle(false)} />
 </div>
 <div className="form-group" style={{ marginBottom: 0 }}>
 <label style={{ fontWeight: '600', fontSize: '13px' }}>Enrollment No *</label>
 <input type="text" name="enrollmentNo" value={values.enrollmentNo}
 onChange={handleChange} placeholder="e.g., 21BSCS001"
 style={inputStyle(false)} />
 </div>
 <div className="form-group" style={{ marginBottom: 0 }}>
 <label style={{ fontWeight: '600', fontSize: '13px' }}>Current CGPA</label>
 <input type="number" step="0.01" min="0" max="10"
 name="cgpa" value={values.cgpa}
 onChange={handleChange} placeholder="e.g., 8.5"
 style={inputStyle(false)} />
 </div>
 </div>
 </div>
 )}

 {/* ── Achievements ── */}
 <div className="form-group">
 <label>Achievements / Extra-Curricular</label>
 <textarea name="achievements" value={values.achievements}
 onChange={handleChange} rows="3"
 placeholder="Describe your achievements, awards, or extra-curricular activities"
 style={{ resize: 'vertical' }} />
 </div>

 <button type="submit" style={{
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white', border: 'none', padding: '12px 32px',
 borderRadius: '8px', fontWeight: '700', fontSize: '15px', cursor: 'pointer',
 }}>
 Continue →
 </button>
 </form>
 );
};

export default PersonalDetails;
