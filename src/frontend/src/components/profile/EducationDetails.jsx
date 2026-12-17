import { useState } from 'react';

const QUALIFICATION_OPTIONS = ['10th', '12th', 'Diploma', 'Bachelor', 'Master', 'PhD'];

const emptyQual = {
  qualification: '',
  courseName: '',
  specialization: '',
  collegeName: '',
  boardName: '',
  yearOfPassing: '',
  percentage: '',
  cgpa: '',
};

const SCHOOL_QUALS = ['10th', '12th'];

// ── Input is defined OUTSIDE EducationDetails so it never remounts on re-render ──
// Receives form, errors, and onChange as props to avoid closure issues
const EduInput = ({ field, label, placeholder, type, required, form, errors, onChange }) => (
  <div style={{ marginBottom: 0 }}>
    <label style={{ display: 'block', fontWeight: '600', fontSize: '13px', marginBottom: '6px', color: '#333' }}>
      {label}{required !== false && ' *'}
    </label>
    <input
      type={type || 'text'}
      value={form[field] || ''}
      onChange={(e) => onChange(field, e.target.value)}
      placeholder={placeholder}
      style={{
        width: '100%',
        border: `2px solid ${errors[field] ? '#ff4444' : '#e1e4e8'}`,
        borderRadius: '8px',
        padding: '10px 14px',
        fontSize: '14px',
        outline: 'none',
        fontFamily: 'inherit',
        boxSizing: 'border-box',
        transition: 'border-color 0.2s',
      }}
      onFocus={(e) => { if (!errors[field]) e.target.style.borderColor = '#667eea'; }}
      onBlur={(e)  => { e.target.style.borderColor = errors[field] ? '#ff4444' : '#e1e4e8'; }}
    />
    {errors[field] && (
      <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors[field]}</div>
    )}
  </div>
);

const EducationDetails = ({ onNext, initialValues = {} }) => {
  const [qualifications, setQualifications] = useState(
    initialValues.qualifications?.length > 0 ? initialValues.qualifications : []
  );
  const [form,      setForm]      = useState({ ...emptyQual });
  const [errors,    setErrors]    = useState({});
  const [formError, setFormError] = useState('');
  const [showForm,  setShowForm]  = useState(false);

  const isSchool = SCHOOL_QUALS.includes(form.qualification);
  const isHigher = form.qualification && !isSchool;

  // ── set field ────────────────────────────────────────────────────────────────
  const set = (field, value) => {
    if (field === 'qualification') {
      setForm({ ...emptyQual, qualification: value });
      setErrors({});
    } else {
      setForm((prev) => ({ ...prev, [field]: value }));
      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  // ── Validate ─────────────────────────────────────────────────────────────────
  const validate = () => {
    const errs = {};
    if (!form.qualification) { errs.qualification = 'Qualification is required'; return errs; }

    if (isSchool) {
      if (!form.collegeName.trim()) errs.collegeName = 'School name is required';
      if (!form.boardName.trim())   errs.boardName   = 'Board is required';
      if (!form.yearOfPassing)      errs.yearOfPassing = 'Year of passing is required';
      else if (parseInt(form.yearOfPassing) < 1990 || parseInt(form.yearOfPassing) > new Date().getFullYear())
        errs.yearOfPassing = `Enter valid year (1990–${new Date().getFullYear()})`;
      if (!form.percentage) errs.percentage = 'Percentage is required';
      else if (parseFloat(form.percentage) < 0 || parseFloat(form.percentage) > 100)
        errs.percentage = 'Percentage must be 0–100';
    }

    if (isHigher) {
      if (!form.courseName.trim())  errs.courseName  = 'Course name is required';
      if (!form.collegeName.trim()) errs.collegeName = 'College name is required';
      if (!form.boardName.trim())   errs.boardName   = 'University is required';
      if (!form.yearOfPassing)      errs.yearOfPassing = 'Year of passing is required';
      else if (parseInt(form.yearOfPassing) < 1990 || parseInt(form.yearOfPassing) > new Date().getFullYear())
        errs.yearOfPassing = `Enter valid year (1990–${new Date().getFullYear()})`;
      if (form.cgpa && (parseFloat(form.cgpa) < 0 || parseFloat(form.cgpa) > 10))
        errs.cgpa = 'CGPA must be 0.0–10.0';
      if (form.percentage && (parseFloat(form.percentage) < 0 || parseFloat(form.percentage) > 100))
        errs.percentage = 'Percentage must be 0–100';
    }
    return errs;
  };

  // ── Add to list ──────────────────────────────────────────────────────────────
  const handleAdd = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    const entry = { qualification: form.qualification };
    if (isSchool) {
      entry.collegeName    = form.collegeName;
      entry.boardName      = form.boardName;
      entry.yearOfPassing  = parseInt(form.yearOfPassing);
      entry.percentage     = parseFloat(form.percentage);
    } else {
      entry.courseName     = form.courseName;
      entry.specialization = form.specialization;
      entry.collegeName    = form.collegeName;
      entry.boardName      = form.boardName;
      entry.yearOfPassing  = parseInt(form.yearOfPassing);
      if (form.cgpa)       entry.cgpa       = parseFloat(form.cgpa);
      if (form.percentage) entry.percentage = parseFloat(form.percentage);
    }

    setQualifications([...qualifications, entry]);
    setForm({ ...emptyQual });
    setErrors({});
    setShowForm(false);
    setFormError('');
  };

  const handleRemove  = (i) => setQualifications(qualifications.filter((_, idx) => idx !== i));

  const handleContinue = () => {
    if (qualifications.length === 0) {
      setFormError('Please add at least one qualification before continuing.');
      return;
    }
    onNext({ qualifications });
  };

  return (
    <div>
      {formError && (
        <div style={{ background: '#ffebee', color: '#c62828', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
          {formError}
        </div>
      )}

      {/* Added qualifications list */}
      {qualifications.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#1a1a2e', marginBottom: '12px' }}>
            Added Qualifications ({qualifications.length})
          </h3>
          {qualifications.map((q, i) => (
            <div key={i} style={{
              background: '#f8f9ff', border: '1px solid #e8eaf0',
              borderRadius: '10px', padding: '14px 16px', marginBottom: '10px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
            }}>
              <div>
                <div style={{ fontWeight: '700', color: '#1a1a2e', marginBottom: '3px' }}>
                  {q.qualification}
                  {q.courseName    && ` — ${q.courseName}`}
                  {q.specialization && ` (${q.specialization})`}
                </div>
                <div style={{ color: '#667eea', fontSize: '13px', marginBottom: '2px' }}>
                  {q.collegeName}{q.boardName && ` | ${q.boardName}`}
                </div>
                <div style={{ color: '#999', fontSize: '12px' }}>
                  Year: {q.yearOfPassing}
                  {q.percentage ? ` | ${q.percentage}%` : ''}
                  {q.cgpa        ? ` | CGPA: ${q.cgpa}` : ''}
                </div>
              </div>
              <button type="button" onClick={() => handleRemove(i)} style={{
                background: '#ffebee', color: '#c62828', border: 'none',
                padding: '5px 12px', borderRadius: '6px', cursor: 'pointer',
                fontSize: '12px', fontWeight: '600', flexShrink: 0, marginLeft: '12px',
              }}>
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add button */}
      {!showForm && (
        <button type="button" onClick={() => setShowForm(true)} style={{
          background: '#ff6b6b', color: 'white', border: 'none',
          padding: '10px 24px', borderRadius: '8px', fontWeight: '600',
          cursor: 'pointer', fontSize: '14px', marginBottom: '20px',
        }}>
          + Add Qualification
        </button>
      )}

      {/* Add form */}
      {showForm && (
        <div style={{
          background: '#f8f9ff', border: '1px solid #e8eaf0',
          borderRadius: '12px', padding: '24px', marginBottom: '20px',
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1a1a2e', marginBottom: '20px' }}>
            Add Education Details
          </h3>

          {/* Qualification dropdown */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontWeight: '600', fontSize: '13px', marginBottom: '10px', color: '#333' }}>
              Qualification *
            </label>
            <select
              value={form.qualification}
              onChange={(e) => set('qualification', e.target.value)}
              style={{
                width: '100%',
                border: `2px solid ${errors.qualification ? '#ff4444' : '#e1e4e8'}`,
                borderRadius: '8px', padding: '10px 14px',
                fontSize: '14px', outline: 'none', fontFamily: 'inherit', cursor: 'pointer',
              }}
            >
              <option value="">-- Select Qualification --</option>
              {QUALIFICATION_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
            {errors.qualification && (
              <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '6px' }}>{errors.qualification}</div>
            )}
          </div>

          {/* 10th / 12th */}
          {isSchool && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <EduInput field="collegeName"   label="School Name"     placeholder="Enter your school name"           form={form} errors={errors} onChange={set} />
                <EduInput field="boardName"     label="Board"           placeholder="e.g., CBSE, GSEB, ICSE"          form={form} errors={errors} onChange={set} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <EduInput field="yearOfPassing" label="Year of Passing" placeholder={`e.g., ${new Date().getFullYear()}`} type="number" form={form} errors={errors} onChange={set} />
                <EduInput field="percentage"    label="Percentage (%)"  placeholder="e.g., 85.50"                     type="number" form={form} errors={errors} onChange={set} />
              </div>
            </>
          )}

          {/* Diploma / Bachelor / Master / PhD */}
          {isHigher && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <EduInput field="courseName"     label="Course Name"        placeholder="e.g., B.Tech, MCA, MBA"       form={form} errors={errors} onChange={set} />
                <EduInput field="specialization" label="Specialization"     placeholder="e.g., Computer Science, IT"  required={false} form={form} errors={errors} onChange={set} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <EduInput field="collegeName"    label="College Name"       placeholder="Enter your college name"      form={form} errors={errors} onChange={set} />
                <EduInput field="boardName"      label="University / Board" placeholder="e.g., GTU, Mumbai University" form={form} errors={errors} onChange={set} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <EduInput field="yearOfPassing"  label="Year of Passing"    placeholder={`e.g., ${new Date().getFullYear()}`} type="number" form={form} errors={errors} onChange={set} />
                <EduInput field="cgpa"           label="CGPA (0.0–10.0)"    placeholder="e.g., 8.50"                   type="number" required={false} form={form} errors={errors} onChange={set} />
                <EduInput field="percentage"     label="Percentage (%)"     placeholder="e.g., 75.00"                  type="number" required={false} form={form} errors={errors} onChange={set} />
              </div>
            </>
          )}

          <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
            <button type="button" onClick={handleAdd} style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white', border: 'none', padding: '10px 28px',
              borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '14px',
            }}>
              Save Education
            </button>
            <button type="button" onClick={() => { setShowForm(false); setForm({ ...emptyQual }); setErrors({}); }} style={{
              background: '#e1e4e8', color: '#333', border: 'none',
              padding: '10px 24px', borderRadius: '8px',
              fontWeight: '600', cursor: 'pointer', fontSize: '14px',
            }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <button type="button" onClick={handleContinue} style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white', border: 'none', padding: '12px 32px',
        borderRadius: '8px', fontWeight: '700', fontSize: '15px', cursor: 'pointer',
      }}>
        Continue →
      </button>
    </div>
  );
};

export default EducationDetails;