import { useState, useRef, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';

const JOB_CATEGORIES = [
  'Information Technology',
  'Software Development',
  'Data Science & Analytics',
  'Artificial Intelligence / ML',
  'Cybersecurity',
  'Cloud & DevOps',
  'Networking & Infrastructure',
  'Finance & Accounting',
  'Banking & Insurance',
  'Marketing & Advertising',
  'Sales & Business Development',
  'Human Resources',
  'Operations & Logistics',
  'Healthcare & Medical',
  'Education & Training',
  'Legal & Compliance',
  'Design & Creative',
  'Manufacturing & Engineering',
  'Construction & Civil',
  'Hospitality & Tourism',
  'Media & Communication',
  'Research & Development',
  'Government & Public Sector',
  'Non-Profit & Social Services',
  'Other',
];

// Experience Required — dropdown options (stored as a string on the Job).
const EXPERIENCE_OPTIONS = [
  'Fresher',
  '0-1 years', '1-2 years', '2-3 years', '3-4 years', '4-5 years',
  '5-6 years', '6-7 years', '7-8 years', '8-9 years', '9-10 years',
  '10+ years',
];

// Qualification Required — multi-select options (stored comma-joined on the Job).
const QUALIFICATION_OPTIONS = [
  '10th', '12th', 'Diploma',
  'BCA', 'B.Sc', 'B.A', 'B.Com', 'BBA', 'B.E/B.Tech', 'MBBS', 'LLB', 'Any Graduate',
  'MCA', 'M.Sc', 'M.A', 'M.Com', 'MBA', 'M.E/M.Tech', 'LLM', 'MD/MS', 'PhD',
  'Any Post Graduate',
];

const inputStyle = (hasErr = false) => ({
  width: '100%',
  border: `2px solid ${hasErr ? '#ff4444' : '#e1e4e8'}`,
  borderRadius: '8px',
  padding: '10px 14px',
  fontSize: '14px',
  outline: 'none',
  fontFamily: 'inherit',
  transition: 'border-color 0.2s',
});

const labelStyle = {
  display: 'block',
  fontWeight: '600',
  marginBottom: '6px',
  fontSize: '13px',
  color: '#333',
};

const sectionTitle = (title) => (
  <h3 style={{
    fontSize: '15px', fontWeight: '700', color: '#667eea',
    marginBottom: '16px', marginTop: '24px',
    paddingBottom: '8px', borderBottom: '2px solid #e8eaf0',
  }}>
    {title}
  </h3>
);

const INITIAL = {
  title: '',
  companyName: '',
  description: '',
  location: '',
  employmentType: 'full-time',
  experienceRequired: '',
  qualificationRequired: '',
  numberOfVacancies: '',
  salaryMin: '',
  salaryMax: '',
  applicationDeadline: '',
};

// ── Multi-select dropdown (reused for categories and qualifications) ─────────
const MultiSelect = ({ options, selected, onChange, placeholder, searchPlaceholder }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = options.filter((c) =>
    c.toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (cat) => {
    if (selected.includes(cat)) {
      onChange(selected.filter((c) => c !== cat));
    } else {
      onChange([...selected, cat]);
    }
  };

  const removeTag = (cat, e) => {
    e.stopPropagation();
    onChange(selected.filter((c) => c !== cat));
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {/* Trigger box */}
      <div
        onClick={() => setOpen((v) => !v)}
        style={{
          border: `2px solid ${open ? '#667eea' : '#e1e4e8'}`,
          borderRadius: '8px',
          padding: '8px 12px',
          fontSize: '14px',
          cursor: 'pointer',
          background: '#fff',
          minHeight: '44px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '6px',
          alignItems: 'center',
          transition: 'border-color 0.2s',
        }}
      >
        {selected.length === 0 ? (
          <span style={{ color: '#aaa' }}>{placeholder}</span>
        ) : (
          selected.map((cat) => (
            <span key={cat} style={{
              background: '#f0f0ff', color: '#667eea',
              border: '1px solid #c5cae9',
              padding: '3px 10px', borderRadius: '12px',
              fontSize: '12px', fontWeight: '600',
              display: 'flex', alignItems: 'center', gap: '4px',
            }}>
              {cat}
              <button
                type="button"
                onClick={(e) => removeTag(cat, e)}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#764ba2', fontSize: '14px', lineHeight: 1,
                  padding: 0, fontWeight: '700',
                }}
              >×</button>
            </span>
          ))
        )}
        <span style={{
          marginLeft: 'auto', color: '#667eea', fontSize: '12px', userSelect: 'none',
        }}>
          {open ? '▲' : '▼'}
        </span>
      </div>

      {/* Dropdown panel — onMouseDown stops outside-click handler from closing it */}
      {open && (
        <div
          onMouseDown={(e) => e.preventDefault()}
          style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
          background: '#fff',
          border: '2px solid #667eea',
          borderRadius: '8px',
          boxShadow: '0 8px 24px rgba(102,126,234,0.15)',
          zIndex: 100,
          maxHeight: '280px',
          display: 'flex',
          flexDirection: 'column',
        }}>
          {/* Search */}
          <div style={{ padding: '10px 12px', borderBottom: '1px solid #e8eaf0' }}>
            <input
              type="text"
              placeholder={searchPlaceholder || 'Search...'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              autoFocus
              style={{
                width: '100%', border: '1px solid #e1e4e8', borderRadius: '6px',
                padding: '7px 10px', fontSize: '13px', outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Select all / clear */}
          <div style={{
            display: 'flex', gap: '8px', padding: '6px 12px',
            borderBottom: '1px solid #e8eaf0', background: '#fafbff',
          }}>
            <button
              type="button"
              onClick={() => onChange(filtered)}
              style={{
                background: '#667eea', color: 'white', border: 'none',
                padding: '4px 12px', borderRadius: '6px',
                fontSize: '12px', fontWeight: '600', cursor: 'pointer',
              }}
            >
              Select All
            </button>
            <button
              type="button"
              onClick={() => onChange([])}
              style={{
                background: '#ffebee', color: '#c62828', border: 'none',
                padding: '4px 12px', borderRadius: '6px',
                fontSize: '12px', fontWeight: '600', cursor: 'pointer',
              }}
            >
              Clear
            </button>
            <span style={{ marginLeft: 'auto', fontSize: '12px', color: '#999', alignSelf: 'center' }}>
              {selected.length} selected
            </span>
          </div>

          {/* Options list */}
          <div style={{ overflowY: 'auto', flex: 1 }}>
            {filtered.length === 0 ? (
              <div style={{ padding: '16px', textAlign: 'center', color: '#999', fontSize: '13px' }}>
                No categories found
              </div>
            ) : (
              filtered.map((cat) => {
                const isSelected = selected.includes(cat);
                return (
                  <div
                    key={cat}
                    onClick={() => toggle(cat)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '10px 14px', cursor: 'pointer',
                      background: isSelected ? '#f0f0ff' : '#fff',
                      borderBottom: '1px solid #f5f5f5',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.background = '#f8f9ff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = isSelected ? '#f0f0ff' : '#fff';
                    }}
                  >
                    {/* Custom checkbox */}
                    <div style={{
                      width: '18px', height: '18px', borderRadius: '4px', flexShrink: 0,
                      border: isSelected ? '2px solid #667eea' : '2px solid #ccc',
                      background: isSelected ? '#667eea' : '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'all 0.15s',
                    }}>
                      {isSelected && (
                        <span style={{ color: 'white', fontSize: '12px', fontWeight: '700', lineHeight: 1 }}>✓</span>
                      )}
                    </div>
                    <span style={{
                      fontSize: '13px', fontWeight: isSelected ? '600' : '400',
                      color: isSelected ? '#667eea' : '#333',
                    }}>
                      {cat}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Main Form ─────────────────────────────────────────────────────────────────
const JobPostForm = ({ onSuccess }) => {
  const [form, setForm] = useState({ ...INITIAL });
  const [categories, setCategories] = useState([]);
  const [qualifications, setQualifications] = useState([]);
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Auto-fill the recruiter's registration data (company name, location) so it
  // shows up in the job post automatically. The recruiter can still edit it.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await axiosInstance.get('/recruiter/profile');
        const p = res.data?.data;
        if (!active || !p) return;
        setForm((prev) => ({
          ...prev,
          companyName: prev.companyName || p.companyName || '',
          location: prev.location || p.location || p.city || '',
        }));
      } catch {
        // Profile may not exist yet — leave the fields blank for manual entry.
      }
    })();
    return () => { active = false; };
  }, []);

  const set = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  // ── Validate ────────────────────────────────────────────────────────────────
  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Job title is required';
    if (!form.description.trim()) errs.description = 'Job description is required';
    if (!form.location.trim()) errs.location = 'Location is required';
    if (!form.experienceRequired) errs.experienceRequired = 'Experience required';
    if (qualifications.length === 0) errs.qualificationRequired = 'Select at least one qualification';
    if (!form.numberOfVacancies) errs.numberOfVacancies = 'Number of vacancies required';
    else if (parseInt(form.numberOfVacancies) < 1) errs.numberOfVacancies = 'Must be at least 1';
    if (!form.applicationDeadline) errs.applicationDeadline = 'Application deadline required';
    else if (new Date(form.applicationDeadline) <= new Date())
      errs.applicationDeadline = 'Deadline must be a future date';
    if (form.salaryMin && form.salaryMax && parseFloat(form.salaryMin) > parseFloat(form.salaryMax))
      errs.salaryMax = 'Max salary must be greater than min salary';
    return errs;
  };

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    try {
      setLoading(true);
      await axiosInstance.post('/jobs', {
        title: form.title.trim(),
        companyName: form.companyName.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        employmentType: form.employmentType,
        experienceRequired: form.experienceRequired,
        qualificationRequired: qualifications.join(', '),
        numberOfVacancies: parseInt(form.numberOfVacancies),
        salaryRange: {
          min: parseFloat(form.salaryMin) || 0,
          max: parseFloat(form.salaryMax) || 0,
        },
        applicationDeadline: form.applicationDeadline,
        category: categories,          // array of selected categories
        requiredSkills: skills,
      });

      setSuccess('Job posted successfully! It is now live.');
      setForm({ ...INITIAL });
      setCategories([]);
      setQualifications([]);
      setSkills([]);
      setErrors({});

      setTimeout(() => {
        setSuccess('');
        onSuccess && onSuccess();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post job. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const addSkill = () => {
    const s = newSkill.trim();
    if (s && !skills.includes(s)) { setSkills([...skills, s]); setNewSkill(''); }
  };

  const removeSkill = (i) => setSkills(skills.filter((_, idx) => idx !== i));

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <form onSubmit={handleSubmit} noValidate>

      {/* Messages */}
      {error && (
        <div style={{ background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ background: '#e8f5e9', color: '#1b5e20', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: '700' }}>
          ✅ {success}
        </div>
      )}

      {/* ── Basic Info ── */}
      {sectionTitle('Basic Information')}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div>
          <label style={labelStyle}>Job Title *</label>
          <input type="text" value={form.title} onChange={(e) => set('title', e.target.value)}
            placeholder="e.g., Software Engineer, HR Manager"
            style={inputStyle(!!errors.title)}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = errors.title ? '#ff4444' : '#e1e4e8'} />
          {errors.title && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.title}</div>}
        </div>
        <div>
          <label style={labelStyle}>Company Name</label>
          <input type="text" value={form.companyName} onChange={(e) => set('companyName', e.target.value)}
            placeholder="Leave blank to use your profile company"
            style={inputStyle()}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
          <div style={{ color: '#999', fontSize: '11px', marginTop: '3px' }}>Auto-filled from your profile if left blank</div>
        </div>
      </div>

      <div style={{ marginBottom: '16px' }}>
        <label style={labelStyle}>Job Description *</label>
        <textarea value={form.description} onChange={(e) => set('description', e.target.value)}
          placeholder="Describe the role, responsibilities, requirements, and benefits..."
          rows="5"
          style={{ ...inputStyle(!!errors.description), resize: 'vertical' }}
          onFocus={(e) => e.target.style.borderColor = '#667eea'}
          onBlur={(e) => e.target.style.borderColor = errors.description ? '#ff4444' : '#e1e4e8'} />
        {errors.description && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.description}</div>}
      </div>

      {/* ── Job Details ── */}
      {sectionTitle('Job Details')}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div>
          <label style={labelStyle}>Location *</label>
          <input type="text" value={form.location} onChange={(e) => set('location', e.target.value)}
            placeholder="e.g., Bangalore, Mumbai, Remote"
            style={inputStyle(!!errors.location)}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = errors.location ? '#ff4444' : '#e1e4e8'} />
          {errors.location && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.location}</div>}
        </div>
        <div>
          <label style={labelStyle}>Employment Type *</label>
          <select value={form.employmentType} onChange={(e) => set('employmentType', e.target.value)} style={inputStyle()}>
            <option value="full-time">Full-Time</option>
            <option value="part-time">Part-Time</option>
            <option value="internship">Internship</option>
            <option value="contract">Contract</option>
          </select>
        </div>
        <div>
          <label style={labelStyle}>Experience Required *</label>
          <select value={form.experienceRequired} onChange={(e) => set('experienceRequired', e.target.value)}
            style={inputStyle(!!errors.experienceRequired)}>
            <option value="">Select experience...</option>
            {EXPERIENCE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          {errors.experienceRequired && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.experienceRequired}</div>}
        </div>
        <div>
          <label style={labelStyle}>Qualification Required *</label>
          <MultiSelect
            options={QUALIFICATION_OPTIONS}
            selected={qualifications}
            onChange={(v) => { setQualifications(v); if (errors.qualificationRequired) setErrors((p) => ({ ...p, qualificationRequired: '' })); }}
            placeholder="Select qualifications..."
            searchPlaceholder="Search qualifications..."
          />
          <div style={{ color: '#999', fontSize: '11px', marginTop: '4px' }}>
            Select one or more (e.g. BCA, MCA, B.E/B.Tech)
          </div>
          {errors.qualificationRequired && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.qualificationRequired}</div>}
        </div>
        <div>
          <label style={labelStyle}>Number of Vacancies *</label>
          <input type="number" min="1" value={form.numberOfVacancies} onChange={(e) => set('numberOfVacancies', e.target.value)}
            placeholder="e.g., 5"
            style={inputStyle(!!errors.numberOfVacancies)}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = errors.numberOfVacancies ? '#ff4444' : '#e1e4e8'} />
          {errors.numberOfVacancies && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.numberOfVacancies}</div>}
        </div>
        <div>
          <label style={labelStyle}>Job Categories</label>
          <MultiSelect
            options={JOB_CATEGORIES}
            selected={categories}
            onChange={setCategories}
            placeholder="Select job categories..."
            searchPlaceholder="Search categories..."
          />
          <div style={{ color: '#999', fontSize: '11px', marginTop: '4px' }}>
            Select one or more categories that fit this role
          </div>
        </div>
      </div>

      {/* ── Salary & Deadline ── */}
      {sectionTitle('Salary & Deadline')}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div>
          <label style={labelStyle}>Min Salary (LPA)</label>
          <input type="number" min="0" value={form.salaryMin} onChange={(e) => set('salaryMin', e.target.value)}
            placeholder="e.g., 5" style={inputStyle()}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
        </div>
        <div>
          <label style={labelStyle}>Max Salary (LPA)</label>
          <input type="number" min="0" value={form.salaryMax} onChange={(e) => set('salaryMax', e.target.value)}
            placeholder="e.g., 12" style={inputStyle(!!errors.salaryMax)}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = errors.salaryMax ? '#ff4444' : '#e1e4e8'} />
          {errors.salaryMax && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.salaryMax}</div>}
        </div>
        <div>
          <label style={labelStyle}>Application Deadline *</label>
          <input type="date" min={minDate} value={form.applicationDeadline}
            onChange={(e) => set('applicationDeadline', e.target.value)}
            style={inputStyle(!!errors.applicationDeadline)}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = errors.applicationDeadline ? '#ff4444' : '#e1e4e8'} />
          {errors.applicationDeadline && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.applicationDeadline}</div>}
        </div>
      </div>

      {/* ── Required Skills ── */}
      {sectionTitle('Required Skills')}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
          <input type="text" value={newSkill} onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
            placeholder="e.g., React, Node.js, Python (press Enter or click Add)"
            style={{ ...inputStyle(), flex: 1 }}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = '#e1e4e8'} />
          <button type="button" onClick={addSkill} style={{
            background: '#667eea', color: 'white', border: 'none',
            padding: '10px 20px', borderRadius: '8px', cursor: 'pointer',
            fontWeight: '600', fontSize: '14px', whiteSpace: 'nowrap',
          }}>
            + Add
          </button>
        </div>
        {skills.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {skills.map((skill, i) => (
              <span key={i} style={{
                background: '#f0f0ff', color: '#667eea',
                border: '1px solid #c5cae9',
                padding: '5px 12px', borderRadius: '16px',
                fontSize: '13px', fontWeight: '600',
                display: 'flex', alignItems: 'center', gap: '6px',
              }}>
                {skill}
                <button type="button" onClick={() => removeSkill(i)} style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#c62828', fontSize: '16px', lineHeight: 1, padding: 0,
                }}>×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ── Submit ── */}
      <button type="submit" disabled={loading} style={{
        background: loading ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white', border: 'none', padding: '14px 40px',
        borderRadius: '10px', fontWeight: '700', fontSize: '16px',
        cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.3s ease',
      }}>
        {loading ? (
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              width: '16px', height: '16px', border: '2px solid white',
              borderTopColor: 'transparent', borderRadius: '50%',
              animation: 'spin 0.8s linear infinite', display: 'inline-block',
            }} />
            Posting Job...
          </span>
        ) : 'Post Job'}
      </button>
    </form>
  );
};

export default JobPostForm;
