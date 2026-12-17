import { useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';

const inputStyle = {
  width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px',
  padding: '10px 14px', fontSize: '14px', outline: 'none', fontFamily: 'inherit',
  transition: 'border-color 0.2s',
};
const labelStyle = {
  display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '13px', color: '#333',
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

const CampusDriveForm = ({ onSuccess }) => {
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState('');

  const [form, setForm] = useState({
    companyName:      '',
    driveDate:        '',
    venue:            '',
    numberOfVacancies:'',
    minimumCgpa:      '',
    selectionProcess: '',
    applicationDeadline: '',
  });

  const [skills,    setSkills]    = useState([]);
  const [newSkill,  setNewSkill]  = useState('');
  const [branches,  setBranches]  = useState([]);
  const [newBranch, setNewBranch] = useState('');
  const [errors,    setErrors]    = useState({});

  const set = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const addTag = (arr, setArr, val, setVal) => {
    const t = val.trim();
    if (t && !arr.includes(t)) { setArr([...arr, t]); setVal(''); }
  };
  const removeTag = (arr, setArr, i) => setArr(arr.filter((_, idx) => idx !== i));

  const validate = () => {
    const errs = {};
    if (!form.companyName.trim())       errs.companyName       = 'Company name is required';
    if (!form.driveDate)                errs.driveDate         = 'Drive date is required';
    else if (new Date(form.driveDate) <= new Date()) errs.driveDate = 'Drive date must be in the future';
    if (!form.venue.trim())             errs.venue             = 'Venue is required';
    if (!form.numberOfVacancies)        errs.numberOfVacancies = 'Number of vacancies is required';
    else if (parseInt(form.numberOfVacancies) < 1) errs.numberOfVacancies = 'Must be at least 1';
    if (!form.applicationDeadline)      errs.applicationDeadline = 'Application deadline is required';
    else if (new Date(form.applicationDeadline) <= new Date()) errs.applicationDeadline = 'Deadline must be in the future';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    try {
      setLoading(true);
      await axiosInstance.post('/coordinator/placement-drive', {
        companyName:         form.companyName.trim(),
        driveDate:           form.driveDate,
        venue:               form.venue.trim(),
        numberOfVacancies:   parseInt(form.numberOfVacancies),
        applicationDeadline: form.applicationDeadline,
        selectionProcess:    form.selectionProcess.trim(),
        eligibleBranches:    branches,
        minimumCriteria: {
          cgpa:   form.minimumCgpa ? parseFloat(form.minimumCgpa) : 0,
          skills,
        },
      });

      setSuccess('Placement drive created successfully!');
      // Reset form
      setForm({ companyName: '', driveDate: '', venue: '', numberOfVacancies: '', minimumCgpa: '', selectionProcess: '', applicationDeadline: '' });
      setSkills([]);
      setBranches([]);
      setErrors({});

      setTimeout(() => {
        setSuccess('');
        onSuccess && onSuccess();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create placement drive. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error   && <div style={{ background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>{error}</div>}
      {success && <div style={{ background: '#e8f5e9', color: '#1b5e20', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: '700' }}>✅ {success}</div>}

      {/* ── Basic Info ── */}
      {sectionTitle('Drive Information')}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div>
          <label style={labelStyle}>Company Name *</label>
          <input type="text" value={form.companyName} onChange={e => set('companyName', e.target.value)}
            placeholder="e.g., TCS, Infosys, Google"
            style={{ ...inputStyle, borderColor: errors.companyName ? '#ff4444' : '#e1e4e8' }}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e  => e.target.style.borderColor = errors.companyName ? '#ff4444' : '#e1e4e8'} />
          {errors.companyName && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.companyName}</div>}
        </div>
        <div>
          <label style={labelStyle}>Number of Vacancies *</label>
          <input type="number" min="1" value={form.numberOfVacancies} onChange={e => set('numberOfVacancies', e.target.value)}
            placeholder="e.g., 10"
            style={{ ...inputStyle, borderColor: errors.numberOfVacancies ? '#ff4444' : '#e1e4e8' }}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e  => e.target.style.borderColor = errors.numberOfVacancies ? '#ff4444' : '#e1e4e8'} />
          {errors.numberOfVacancies && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.numberOfVacancies}</div>}
        </div>
        <div>
          <label style={labelStyle}>Drive Date *</label>
          <input type="date" min={minDate} value={form.driveDate} onChange={e => set('driveDate', e.target.value)}
            style={{ ...inputStyle, borderColor: errors.driveDate ? '#ff4444' : '#e1e4e8' }}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e  => e.target.style.borderColor = errors.driveDate ? '#ff4444' : '#e1e4e8'} />
          {errors.driveDate && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.driveDate}</div>}
        </div>
        <div>
          <label style={labelStyle}>Application Deadline *</label>
          <input type="date" min={minDate} value={form.applicationDeadline} onChange={e => set('applicationDeadline', e.target.value)}
            style={{ ...inputStyle, borderColor: errors.applicationDeadline ? '#ff4444' : '#e1e4e8' }}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e  => e.target.style.borderColor = errors.applicationDeadline ? '#ff4444' : '#e1e4e8'} />
          {errors.applicationDeadline && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.applicationDeadline}</div>}
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Venue *</label>
          <input type="text" value={form.venue} onChange={e => set('venue', e.target.value)}
            placeholder="e.g., Main Auditorium, Campus Block A"
            style={{ ...inputStyle, borderColor: errors.venue ? '#ff4444' : '#e1e4e8' }}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e  => e.target.style.borderColor = errors.venue ? '#ff4444' : '#e1e4e8'} />
          {errors.venue && <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{errors.venue}</div>}
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Selection Process</label>
          <input type="text" value={form.selectionProcess} onChange={e => set('selectionProcess', e.target.value)}
            placeholder="e.g., Written Test → Group Discussion → Technical Interview → HR Interview"
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e  => e.target.style.borderColor = '#e1e4e8'} />
        </div>
      </div>

      {/* ── Eligibility ── */}
      {sectionTitle('Eligibility Criteria')}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div>
          <label style={labelStyle}>Minimum CGPA</label>
          <input type="number" step="0.1" min="0" max="10" value={form.minimumCgpa} onChange={e => set('minimumCgpa', e.target.value)}
            placeholder="e.g., 7.0"
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e  => e.target.style.borderColor = '#e1e4e8'} />
        </div>
      </div>

      {/* Eligible Branches */}
      <div style={{ marginBottom: '16px' }}>
        <label style={labelStyle}>Eligible Branches</label>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
          <input type="text" value={newBranch} onChange={e => setNewBranch(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(branches, setBranches, newBranch, setNewBranch); } }}
            placeholder="e.g., CSE, IT, ECE (press Enter or click Add)"
            style={{ ...inputStyle, flex: 1 }}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e  => e.target.style.borderColor = '#e1e4e8'} />
          <button type="button" onClick={() => addTag(branches, setBranches, newBranch, setNewBranch)}
            style={{ background: '#667eea', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px', whiteSpace: 'nowrap' }}>
            + Add
          </button>
        </div>
        {branches.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {branches.map((b, i) => (
              <span key={i} style={{ background: '#e3f2fd', color: '#1565c0', border: '1px solid #90caf9', padding: '5px 12px', borderRadius: '16px', fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                {b}
                <button type="button" onClick={() => removeTag(branches, setBranches, i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#c62828', fontSize: '16px', lineHeight: 1, padding: 0 }}>×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Required Skills */}
      <div style={{ marginBottom: '24px' }}>
        <label style={labelStyle}>Required Skills</label>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
          <input type="text" value={newSkill} onChange={e => setNewSkill(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(skills, setSkills, newSkill, setNewSkill); } }}
            placeholder="e.g., Java, Python, SQL (press Enter or click Add)"
            style={{ ...inputStyle, flex: 1 }}
            onFocus={e => e.target.style.borderColor = '#667eea'}
            onBlur={e  => e.target.style.borderColor = '#e1e4e8'} />
          <button type="button" onClick={() => addTag(skills, setSkills, newSkill, setNewSkill)}
            style={{ background: '#667eea', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px', whiteSpace: 'nowrap' }}>
            + Add
          </button>
        </div>
        {skills.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {skills.map((s, i) => (
              <span key={i} style={{ background: '#f0f0ff', color: '#667eea', border: '1px solid #c5cae9', padding: '5px 12px', borderRadius: '16px', fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                {s}
                <button type="button" onClick={() => removeTag(skills, setSkills, i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#c62828', fontSize: '16px', lineHeight: 1, padding: 0 }}>×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Submit */}
      <button type="submit" disabled={loading} style={{
        background: loading ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white', border: 'none', padding: '13px 40px',
        borderRadius: '8px', fontWeight: '700', fontSize: '15px',
        cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.3s ease',
      }}>
        {loading ? (
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '16px', height: '16px', border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />
            Creating...
          </span>
        ) : 'Create Placement Drive'}
      </button>
    </form>
  );
};

export default CampusDriveForm;
