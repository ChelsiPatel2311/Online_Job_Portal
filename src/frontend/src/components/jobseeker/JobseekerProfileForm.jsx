import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { useAuth } from '../../hooks/useAuth';

const INDIA_STATES = ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Delhi","Jammu & Kashmir","Ladakh","Chandigarh","Puducherry","Andaman & Nicobar","Dadra & Nagar Haveli","Daman & Diu","Lakshadweep"];

const STATE_CITIES = {
  "Gujarat": ["Ahmedabad","Surat","Vadodara","Rajkot","Gandhinagar","Bhavnagar","Jamnagar","Junagadh","Anand","Navsari","Morbi","Mehsana","Bharuch","Valsad","Amreli","Botad","Dahod","Porbandar","Surendranagar","Patan"],
  "Maharashtra": ["Mumbai","Pune","Nagpur","Thane","Nashik","Aurangabad","Solapur","Kolhapur","Amravati","Nanded","Sangli","Malegaon","Latur","Dhule","Ahmednagar","Akola","Chandrapur","Parbhani","Jalgaon","Satara"],
  "Uttar Pradesh": ["Lucknow","Kanpur","Ghaziabad","Agra","Meerut","Varanasi","Prayagraj","Bareilly","Aligarh","Moradabad","Saharanpur","Gorakhpur","Faizabad","Jhansi","Mathura","Noida","Firozabad","Muzaffarnagar"],
  "Karnataka": ["Bengaluru","Mysuru","Hubli","Mangaluru","Belagavi","Kalaburagi","Tumkur","Davanagere","Bellary","Bijapur","Shimoga","Gulbarga","Bidar","Hospet","Gadag","Udupi","Robertson","Hassan"],
  "Tamil Nadu": ["Chennai","Coimbatore","Madurai","Tiruchirappalli","Salem","Tirunelveli","Tiruppur","Vellore","Erode","Thoothukudi","Dindigul","Thanjavur","Ranipet","Sivakasi","Karur","Hosur"],
  "Rajasthan": ["Jaipur","Jodhpur","Kota","Bikaner","Ajmer","Udaipur","Bhilwara","Alwar","Sikar","Sri Ganganagar","Bharatpur","Pali","Barmer","Tonk","Churu"],
  "Delhi": ["New Delhi","North Delhi","South Delhi","East Delhi","West Delhi","Central Delhi","Dwarka","Rohini","Janakpuri","Laxmi Nagar","Saket","Karol Bagh"],
  "West Bengal": ["Kolkata","Howrah","Durgapur","Asansol","Siliguri","Bardhaman","Malda","Baharampur","Habra","Kharagpur","Shantipur","Dankuni"],
  "Telangana": ["Hyderabad","Warangal","Nizamabad","Khammam","Karimnagar","Ramagundam","Mahabubnagar","Nalgonda","Adilabad","Suryapet"],
  "Andhra Pradesh": ["Visakhapatnam","Vijayawada","Guntur","Nellore","Kurnool","Tirupati","Rajahmundry","Kakinada","Eluru","Ongole","Anantapur","Kadapa"],
};

const getCitiesForState = (state) => STATE_CITIES[state] || [];

const JobseekerProfileForm = () => {
  const { userRole } = useAuth();
  const isStudent = userRole === 'student';

  const [loading,  setLoading]  = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState('');

  // ── Form state ────────────────────────────────────────────────────────────────
  const [form, setForm] = useState({
    // Personal
    contactNumber:  '',
    gender:         '',
    city:           '',
    state:          '',
    country:        'India',
    workStatus:     'Fresher',
    languagesKnown: '',
    achievements:   '',
    // Online profiles
    linkedinUrl:    '',
    githubUrl:      '',
    portfolioUrl:   '',
    // Student-only
    collegeName:    '',
    studentID:      '',
    enrollmentNo:   '',
    course:         '',
    branch:         '',
    yearOfStudy:    '1',
    cgpa:           '',
  });

  // Skills (tag arrays)
  const [technicalSkills, setTechnicalSkills] = useState([]);
  const [softSkills,      setSoftSkills]      = useState([]);
  const [certifications,  setCertifications]  = useState([]);
  const [toolsKnown,      setToolsKnown]      = useState([]);
  const [resumeUrl,       setResumeUrl]       = useState('');

  // New tag inputs
  const [newTech,  setNewTech]  = useState('');
  const [newSoft,  setNewSoft]  = useState('');
  const [newCert,  setNewCert]  = useState('');
  const [newTool,  setNewTool]  = useState('');

  // ── Fetch existing profile on mount ──────────────────────────────────────────
  useEffect(() => {
    fetchProfile();
  }, [userRole]);

  const fetchProfile = async () => {
    try {
      setFetching(true);
      const endpoint = isStudent ? '/profile/student' : '/profile/jobseeker';
      const res = await axiosInstance.get(endpoint);
      const p   = res.data.data;
      if (p) {
        setForm({
          contactNumber:  p.contactNumber  || '',
          gender:         p.gender         || '',
          city:           p.city           || '',
          state:          p.state          || '',
          country:        p.country        || 'India',
          workStatus:     p.workStatus     || 'Fresher',
          languagesKnown: Array.isArray(p.languagesKnown)
            ? p.languagesKnown.join(', ')
            : p.languagesKnown || '',
          achievements:   p.achievements   || '',
          linkedinUrl:    p.linkedinUrl    || '',
          githubUrl:      p.githubUrl      || '',
          portfolioUrl:   p.portfolioUrl   || '',
          // Student fields
          collegeName:    p.collegeName    || '',
          studentID:      p.studentID      || '',
          enrollmentNo:   p.enrollmentNo   || '',
          course:         p.course         || '',
          branch:         p.branch         || '',
          yearOfStudy:    String(p.yearOfStudy || '1'),
          cgpa:           p.cgpa           || '',
        });
        setTechnicalSkills(p.technicalSkills || []);
        setSoftSkills(p.softSkills           || []);
        setCertifications(p.certifications   || []);
        setToolsKnown(p.toolsKnown           || []);
        setResumeUrl(p.resumeUrl             || '');
      }
    } catch {
      // Profile not created yet — form stays empty
    } finally {
      setFetching(false);
    }
  };

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  // ── Tag helpers ───────────────────────────────────────────────────────────────
  const addTag = (arr, setArr, val, setVal) => {
    const trimmed = val.trim();
    if (trimmed && !arr.includes(trimmed)) {
      setArr([...arr, trimmed]);
      setVal('');
    }
  };
  const removeTag = (arr, setArr, index) => setArr(arr.filter((_, i) => i !== index));

  const TagInput = ({ label, tags, setTags, input, setInput, color = '#667eea', bg = '#f0f0ff' }) => (
    <div style={{ marginBottom: '20px' }}>
      <label style={labelStyle}>{label}</label>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(tags, setTags, input, setInput); } }}
          placeholder={`Add ${label.toLowerCase()} and press Enter`}
          style={{ ...inputStyle, flex: 1 }}
          onFocus={(e) => e.target.style.borderColor = color}
          onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'}
        />
        <button
          type="button"
          onClick={() => addTag(tags, setTags, input, setInput)}
          style={{
            background: color, color: 'white', border: 'none',
            padding: '10px 18px', borderRadius: '8px',
            cursor: 'pointer', fontWeight: '600', fontSize: '13px',
          }}
        >
          Add
        </button>
      </div>
      {tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {tags.map((tag, i) => (
            <span key={i} style={{
              background: bg, color, border: `1px solid ${color}40`,
              padding: '5px 12px', borderRadius: '16px',
              fontSize: '13px', fontWeight: '600',
              display: 'flex', alignItems: 'center', gap: '6px',
            }}>
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tags, setTags, i)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color, fontSize: '16px', lineHeight: 1, padding: 0 }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );

  // ── Submit ────────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.contactNumber.trim()) { setError('Contact number is required.'); return; }
    if (!form.gender)               { setError('Gender is required.'); return; }
    if (!form.city.trim())          { setError('City is required.'); return; }
    if (!form.state.trim())         { setError('State is required.'); return; }

    try {
      setLoading(true);
      const endpoint = isStudent ? '/profile/student' : '/profile/jobseeker';

      const payload = {
        contactNumber:   form.contactNumber.trim(),
        gender:          form.gender,
        city:            form.city.trim(),
        state:           form.state.trim(),
        country:         form.country.trim() || 'India',
        workStatus:      form.workStatus,
        languagesKnown:  form.languagesKnown.split(',').map(s => s.trim()).filter(Boolean),
        achievements:    form.achievements.trim(),
        linkedinUrl:     form.linkedinUrl.trim(),
        githubUrl:       form.githubUrl.trim(),
        portfolioUrl:    form.portfolioUrl.trim(),
        technicalSkills,
        softSkills,
        certifications,
        toolsKnown,
      };

      if (isStudent) {
        payload.collegeName  = form.collegeName.trim();
        payload.studentID    = form.studentID.trim();
        payload.enrollmentNo = form.enrollmentNo.trim();
        payload.course       = form.course.trim();
        payload.branch       = form.branch.trim();
        payload.yearOfStudy  = parseInt(form.yearOfStudy) || 1;
        payload.cgpa         = parseFloat(form.cgpa) || 0;
      }

      await axiosInstance.post(endpoint, payload);
      setSuccess('Profile saved successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px',
    padding: '10px 14px', fontSize: '14px', outline: 'none', fontFamily: 'inherit',
    transition: 'border-color 0.2s',
  };
  const labelStyle = {
    display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '13px', color: '#333',
  };
  const sectionTitle = (title, color = '#667eea') => (
    <h3 style={{
      fontSize: '15px', fontWeight: '700', color,
      marginBottom: '16px', marginTop: '24px',
      paddingBottom: '8px', borderBottom: '2px solid #e8eaf0',
    }}>
      {title}
    </h3>
  );

  if (fetching) return (
    <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
      Loading your profile...
    </div>
  );

  return (
    <form onSubmit={handleSubmit} noValidate>

      {/* Messages */}
      {error   && <div style={{ background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>{error}</div>}
      {success && <div style={{ background: '#e8f5e9', color: '#1b5e20', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: '700' }}>✅ {success}</div>}

      {/* ── Personal Information ── */}
      {sectionTitle('Personal Information')}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div>
          <label style={labelStyle}>Contact Number *</label>
          <input type="tel" value={form.contactNumber} onChange={(e) => set('contactNumber', e.target.value)}
            placeholder="10-digit mobile number" style={inputStyle} maxLength={10}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'} />
        </div>
        <div>
          <label style={labelStyle}>Gender *</label>
          <select value={form.gender} onChange={(e) => set('gender', e.target.value)} style={inputStyle}>
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label style={labelStyle}>City *</label>
          <input type="text" value={form.city} onChange={(e) => set('city', e.target.value)}
            placeholder="Your city" style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'} />
        </div>
        <div>
          <label style={labelStyle}>State *</label>
          <input type="text" value={form.state} onChange={(e) => set('state', e.target.value)}
            placeholder="Your state" style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'} />
        </div>
        <div>
          <label style={labelStyle}>Country</label>
          <input type="text" value={form.country} onChange={(e) => set('country', e.target.value)}
            placeholder="Country" style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'} />
        </div>
        <div>
          <label style={labelStyle}>Work Status</label>
          <select value={form.workStatus} onChange={(e) => set('workStatus', e.target.value)} style={inputStyle}>
            <option value="Fresher">Fresher</option>
            <option value="Experienced">Experienced</option>
          </select>
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Languages Known (comma separated)</label>
          <input type="text" value={form.languagesKnown} onChange={(e) => set('languagesKnown', e.target.value)}
            placeholder="e.g., English, Hindi, Gujarati" style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Achievements / Extra-Curricular</label>
          <textarea value={form.achievements} onChange={(e) => set('achievements', e.target.value)}
            placeholder="Awards, achievements, extra-curricular activities..."
            rows="3" style={{ ...inputStyle, resize: 'vertical' }}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'} />
        </div>
      </div>

      {/* ── Student Information ── */}
      {isStudent && (
        <>
          {sectionTitle('Student Information', '#3949ab')}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={labelStyle}>College Name</label>
              <input type="text" value={form.collegeName} onChange={(e) => set('collegeName', e.target.value)}
                placeholder="e.g., SRIMCA, Uka Tarsadia University" style={inputStyle}
                onFocus={(e) => e.target.style.borderColor = '#3949ab'}
                onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'} />
            </div>
            <div>
              <label style={labelStyle}>Course</label>
              <input type="text" value={form.course} onChange={(e) => set('course', e.target.value)}
                placeholder="e.g., MCA, B.Tech, BCA" style={inputStyle}
                onFocus={(e) => e.target.style.borderColor = '#3949ab'}
                onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'} />
            </div>
            <div>
              <label style={labelStyle}>Branch / Specialization</label>
              <input type="text" value={form.branch} onChange={(e) => set('branch', e.target.value)}
                placeholder="e.g., Computer Science, IT" style={inputStyle}
                onFocus={(e) => e.target.style.borderColor = '#3949ab'}
                onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'} />
            </div>
            <div>
              <label style={labelStyle}>Year of Study</label>
              <select value={form.yearOfStudy} onChange={(e) => set('yearOfStudy', e.target.value)} style={inputStyle}>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Student ID</label>
              <input type="text" value={form.studentID} onChange={(e) => set('studentID', e.target.value)}
                placeholder="e.g., STU2024001" style={inputStyle}
                onFocus={(e) => e.target.style.borderColor = '#3949ab'}
                onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'} />
            </div>
            <div>
              <label style={labelStyle}>Enrollment No</label>
              <input type="text" value={form.enrollmentNo} onChange={(e) => set('enrollmentNo', e.target.value)}
                placeholder="e.g., 21BSCS001" style={inputStyle}
                onFocus={(e) => e.target.style.borderColor = '#3949ab'}
                onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'} />
            </div>
            <div>
              <label style={labelStyle}>Current CGPA</label>
              <input type="number" step="0.01" min="0" max="10" value={form.cgpa}
                onChange={(e) => set('cgpa', e.target.value)}
                placeholder="e.g., 8.5" style={inputStyle}
                onFocus={(e) => e.target.style.borderColor = '#3949ab'}
                onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'} />
            </div>
          </div>
        </>
      )}

      {/* ── Skills ── */}
      {sectionTitle('Skills & Certifications')}
      <TagInput label="Technical Skills"  tags={technicalSkills} setTags={setTechnicalSkills} input={newTech}  setInput={setNewTech}  color="#667eea" bg="#f0f0ff" />
      <TagInput label="Soft Skills"       tags={softSkills}      setTags={setSoftSkills}      input={newSoft}  setInput={setNewSoft}  color="#764ba2" bg="#f5f0ff" />
      <TagInput label="Certifications"    tags={certifications}  setTags={setCertifications}  input={newCert}  setInput={setNewCert}  color="#ff6b6b" bg="#fff0f0" />
      <TagInput label="Tools Known"       tags={toolsKnown}      setTags={setToolsKnown}      input={newTool}  setInput={setNewTool}  color="#28a745" bg="#f0fff4" />

      {/* ── Online Profiles ── */}
      {sectionTitle('Online Profiles (Optional)')}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        <div>
          <label style={labelStyle}>LinkedIn URL</label>
          <input type="url" value={form.linkedinUrl} onChange={(e) => set('linkedinUrl', e.target.value)}
            placeholder="https://linkedin.com/in/..." style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = '#0077b5'}
            onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'} />
        </div>
        <div>
          <label style={labelStyle}>GitHub URL</label>
          <input type="url" value={form.githubUrl} onChange={(e) => set('githubUrl', e.target.value)}
            placeholder="https://github.com/..." style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = '#333'}
            onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'} />
        </div>
        <div>
          <label style={labelStyle}>Portfolio URL</label>
          <input type="url" value={form.portfolioUrl} onChange={(e) => set('portfolioUrl', e.target.value)}
            placeholder="https://yourportfolio.com" style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = '#ff6b6b'}
            onBlur={(e)  => e.target.style.borderColor = '#e1e4e8'} />
        </div>
      </div>

      {/* ── Resume Upload & View ── */}
      {sectionTitle('Resume')}
      <div style={{ marginBottom: '24px' }}>
        {/* Show current resume if exists */}
        {resumeUrl && (
          <div style={{
            background: '#e8f5e9', border: '1px solid #a5d6a7',
            borderRadius: '10px', padding: '14px 16px', marginBottom: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px',
          }}>
            <div>
              <div style={{ fontWeight: '700', color: '#1b5e20', fontSize: '14px', marginBottom: '2px' }}>
                Current Resume
              </div>
              <div style={{ color: '#555', fontSize: '12px' }}>
                {resumeUrl.split('/').pop()}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <a
                href={`http://localhost:5000${resumeUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: '#28a745', color: 'white', padding: '7px 16px',
                  borderRadius: '6px', textDecoration: 'none', fontWeight: '600', fontSize: '13px',
                }}
              >
                View / Download
              </a>
            </div>
          </div>
        )}

        {/* Upload new resume */}
        <div>
          <label style={labelStyle}>Upload New Resume (PDF, DOC, DOCX — Max 5MB)</label>
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (file.size > 5 * 1024 * 1024) { setError('File size must not exceed 5MB'); return; }
              try {
                const formDataObj = new FormData();
                formDataObj.append('resume', file);
                const res = await axiosInstance.post('/profile/resume', formDataObj, {
                  headers: { 'Content-Type': 'multipart/form-data' },
                });
                setResumeUrl(res.data.data?.resumeUrl || '');
                setSuccess('Resume uploaded successfully!');
                setTimeout(() => setSuccess(''), 3000);
              } catch (err) {
                setError(err.response?.data?.message || 'Resume upload failed');
              }
            }}
            style={{
              width: '100%', border: '2px dashed #e1e4e8', borderRadius: '8px',
              padding: '12px', fontSize: '14px', cursor: 'pointer',
            }}
          />
        </div>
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
            <span style={{
              width: '16px', height: '16px', border: '2px solid white',
              borderTopColor: 'transparent', borderRadius: '50%',
              animation: 'spin 0.8s linear infinite', display: 'inline-block',
            }} />
            Saving...
          </span>
        ) : 'Save Profile'}
      </button>
    </form>
  );
};

export default JobseekerProfileForm;
