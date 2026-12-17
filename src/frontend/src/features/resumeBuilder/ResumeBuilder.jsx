import { useState, useEffect, useRef, useCallback } from 'react';
import generatePDF, { Resolution, Margin } from 'react-to-pdf';
import { toast } from 'react-toastify';
import { useResume } from './hooks/useResume';
import Template1_Classic  from './components/templates/Template1_Classic';
import Template2_Modern   from './components/templates/Template2_Modern';
import Template3_Creative from './components/templates/Template3_Creative';
import Template4_Minimal  from './components/templates/Template4_Minimal';
import StepProgressBar    from './components/StepProgressBar';
import ResumeCard         from './components/ResumeCard';
import TemplateSelector   from './TemplateSelector';
import Step1_PersonalInfo from './components/FormSteps/Step1_PersonalInfo';
import Step2_Education    from './components/FormSteps/Step2_Education';
import Step3_Experience   from './components/FormSteps/Step3_Experience';
import Step4_Skills       from './components/FormSteps/Step4_Skills';
import Step5_Projects     from './components/FormSteps/Step5_Projects';
import Step6_Certifications from './components/FormSteps/Step6_Certifications';
import './styles/resumeBuilder.css';
import axiosInstance from '../../utils/axiosInstance';
import { useAuth } from '../../hooks/useAuth';

const TEMPLATE_MAP = {
  template1: Template1_Classic,
  template2: Template2_Modern,
  template3: Template3_Creative,
  template4: Template4_Minimal,
};

const TEMPLATE_NAMES = {
  template1: 'Classic Professional',
  template2: 'Modern Split',
  template3: 'Creative Accent',
  template4: 'Minimal Clean',
};

const EMPTY_FORM = {
  title: 'My Resume',
  templateId: 'template1',
  personalInfo: { fullName: '', email: '', phone: '', location: '', linkedIn: '', portfolio: '', github: '', summary: '' },
  education: [],
  experience: [],
  skills: [],
  projects: [],
  certifications: [],
};

const DRAFT_KEY = 'resume_builder_draft';


// ── Start Choice Modal ────────────────────────────────────────
const StartChoiceModal = ({ onAutoFill, onScratch, onCancel, loading }) => (
  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px' }}>
    <div style={{ background: 'white', borderRadius: '20px', padding: '36px', maxWidth: '480px', width: '100%', boxShadow: '0 24px 64px rgba(0,0,0,0.3)' }}>
      <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#1a1a2e', textAlign: 'center', marginBottom: '8px' }}>Create New Resume</h2>
      <p style={{ color: '#666', textAlign: 'center', fontSize: '14px', marginBottom: '28px' }}>
        How would you like to start?
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
        {/* Auto-fill option */}
        <button
          onClick={onAutoFill}
          disabled={loading}
          style={{
            background: loading ? '#f5f5f5' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: loading ? '#999' : 'white',
            border: 'none', borderRadius: '14px', padding: '24px 16px',
            cursor: loading ? 'not-allowed' : 'pointer',
            textAlign: 'center', transition: 'all 0.2s',
            boxShadow: loading ? 'none' : '0 4px 16px rgba(102,126,234,0.4)',
          }}
        >
          <div style={{ fontSize: '36px', marginBottom: '10px' }}>📋</div>
          <div style={{ fontWeight: '800', fontSize: '15px', marginBottom: '6px' }}>
            {loading ? 'Loading Profile...' : 'Auto-fill from Profile'}
          </div>
          <div style={{ fontSize: '12px', opacity: 0.85, lineHeight: '1.5' }}>
            Pre-fill with your saved profile data — personal info, education, skills & more
          </div>
        </button>

        {/* Scratch option */}
        <button
          onClick={onScratch}
          style={{
            background: 'white', color: '#1a1a2e',
            border: '2px solid #e1e4e8', borderRadius: '14px', padding: '24px 16px',
            cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = '#667eea'; e.currentTarget.style.background = '#f8f9ff'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = '#e1e4e8'; e.currentTarget.style.background = 'white'; }}
        >
          <div style={{ fontSize: '36px', marginBottom: '10px' }}>✏️</div>
          <div style={{ fontWeight: '800', fontSize: '15px', color: '#1a1a2e', marginBottom: '6px' }}>Start from Scratch</div>
          <div style={{ fontSize: '12px', color: '#888', lineHeight: '1.5' }}>
            Begin with a blank resume and fill in all details manually
          </div>
        </button>
      </div>

      <button
        onClick={onCancel}
        style={{ width: '100%', padding: '12px', background: '#f5f5f5', color: '#666', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}
      >
        Cancel
      </button>
    </div>
  </div>
);
// ── Delete Confirmation Modal ─────────────────────────────────
const DeleteModal = ({ title, onConfirm, onCancel }) => (
  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px' }}>
    <div style={{ background: 'white', borderRadius: '16px', padding: '32px', maxWidth: '420px', width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
      <div style={{ fontSize: '40px', textAlign: 'center', marginBottom: '16px' }}>🗑️</div>
      <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#1a1a2e', textAlign: 'center', marginBottom: '8px' }}>Delete Resume?</h3>
      <p style={{ color: '#666', textAlign: 'center', fontSize: '14px', marginBottom: '24px' }}>
        Are you sure you want to delete <strong>"{title}"</strong>? This cannot be undone.
      </p>
      <div style={{ display: 'flex', gap: '12px' }}>
        <button onClick={onCancel} style={{ flex: 1, padding: '12px', background: '#f5f5f5', color: '#333', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}>Cancel</button>
        <button onClick={onConfirm} style={{ flex: 1, padding: '12px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' }}>Delete</button>
      </div>
    </div>
  </div>
);

// ── Preview Modal ─────────────────────────────────────────────
const PreviewModal = ({ resume, onClose, onEdit }) => {
  const pdfRef = useRef();
  const [downloading, setDownloading] = useState(false);
  const TemplateComp = TEMPLATE_MAP[resume?.templateId] || Template1_Classic;
  const name = resume?.personalInfo?.fullName || 'Resume';

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await generatePDF(pdfRef, {
        filename: `${resume.title}_${name}_Resume.pdf`,
        resolution: Resolution.HIGH,
        page: { margin: Margin.SMALL, format: 'A4', orientation: 'portrait' },
      });
      toast.success('PDF downloaded successfully!');
    } catch (e) {
      toast.error('PDF download failed. Try again.');
    }
    setDownloading(false);
  };

  if (!resume) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 9998, display: 'flex', flexDirection: 'column' }}>
      {/* Toolbar */}
      <div className="rb-toolbar" style={{ background: '#1a1a2e', padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
        <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>← Back</button>
        <span style={{ color: 'white', fontWeight: '700', fontSize: '15px', flex: 1 }}>{resume.title}</span>
        <span style={{ background: '#667eea', color: 'white', borderRadius: '10px', padding: '3px 12px', fontSize: '12px', fontWeight: '700' }}>{TEMPLATE_NAMES[resume.templateId] || 'Classic'}</span>
        <button onClick={onEdit} style={{ background: '#28a745', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>Edit Resume</button>
        <button onClick={handleDownload} disabled={downloading} style={{ background: downloading ? '#ccc' : '#667eea', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '8px', cursor: downloading ? 'not-allowed' : 'pointer', fontWeight: '700', fontSize: '13px' }}>
          {downloading ? 'Generating...' : 'Download PDF'}
        </button>
      </div>
      {/* Preview area */}
      <div style={{ flex: 1, overflow: 'auto', display: 'flex', justifyContent: 'center', padding: '24px', background: '#2d3748' }}>
        <div ref={pdfRef} style={{ width: '210mm', background: 'white', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
          <TemplateComp resumeData={resume} />
        </div>
      </div>
    </div>
  );
};

// ── Resume Form (7-step wizard) ───────────────────────────────
const ResumeForm = ({ editingResume, onSave, onCancel, saving, isAutoFill }) => {
  const [step, setStep] = useState(0);
  const [autoFillReview, setAutoFillReview] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState(() => {
    if (editingResume) return { ...EMPTY_FORM, ...editingResume };
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) { try { return JSON.parse(draft); } catch { return { ...EMPTY_FORM }; } }
    return { ...EMPTY_FORM };
  });

  const TemplateComp = TEMPLATE_MAP[form.templateId] || Template1_Classic;

  // Auto-save draft every 30s
  useEffect(() => {
    const t = setInterval(() => {
      if (!editingResume) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
      }
    }, 30000);
    return () => clearInterval(t);
  }, [form, editingResume]);

  const validateStep = () => {
    if (step === 1) {
      const p = form.personalInfo;
      if (!p.fullName?.trim()) { toast.error('Full name is required'); return false; }
      if (!p.email?.trim())    { toast.error('Email is required'); return false; }
      if (!p.phone?.trim())    { toast.error('Phone is required'); return false; }
      if (!p.location?.trim()) { toast.error('Location is required'); return false; }
    }
    if (!form.title?.trim()) { toast.error('Resume title is required'); return false; }
    return true;
  };

  const next = () => { if (validateStep()) setStep(s => Math.min(s + 1, 6)); };
  const back = () => setStep(s => Math.max(s - 1, 0));

  const handleSave = (redirect = true) => {
    if (!validateStep()) return;
    localStorage.removeItem(DRAFT_KEY);
    onSave(form, redirect);
  };

  // ── AUTO-FILL REVIEW SCREEN ──────────────────────────────────
  if (autoFillReview) {
    const ReviewTemplateComp = TEMPLATE_MAP[form.templateId] || Template1_Classic;
    return (
      <div>
        {/* Header */}
        <div style={{ background: "white", borderRadius: "14px", padding: "20px 24px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)", marginBottom: "20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h2 style={{ fontSize: "22px", fontWeight: "800", color: "#1a1a2e", marginBottom: "4px" }}>{form.title || "Resume Preview"}</h2>
            <p style={{ color: "#666", fontSize: "13px", margin: 0 }}>Your profile data has been auto-filled. Review below and save or edit.</p>
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button onClick={() => { setAutoFillReview(false); setStep(0); }} style={{ background: "#f0f0ff", color: "#667eea", border: "none", padding: "10px 20px", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "13px" }}>
              Change Template
            </button>
            <button onClick={() => { setAutoFillReview(false); setStep(1); }} style={{ background: "#fff3e0", color: "#e65100", border: "none", padding: "10px 20px", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "13px" }}>
              Edit Details
            </button>
            <button onClick={() => { handleSave(true); }} disabled={saving} style={{ background: saving ? "#ccc" : "linear-gradient(135deg, #28a745, #20c997)", color: "white", border: "none", padding: "10px 24px", borderRadius: "8px", cursor: saving ? "not-allowed" : "pointer", fontWeight: "700", fontSize: "13px" }}>
              {saving ? "Saving..." : "Save Resume"}
            </button>
            <button onClick={onCancel} style={{ background: "#f5f5f5", color: "#666", border: "none", padding: "10px 18px", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "13px" }}>
              Cancel
            </button>
          </div>
        </div>

        {/* Template badge */}
        <div style={{ marginBottom: "16px", display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ background: "#f0f0ff", color: "#667eea", borderRadius: "10px", padding: "4px 14px", fontSize: "12px", fontWeight: "700" }}>
            {TEMPLATE_NAMES[form.templateId] || "Classic"}
          </span>
          <span style={{ color: "#999", fontSize: "12px" }}>Click "Edit Details" to modify any section</span>
        </div>

        {/* Resume preview */}
        <div style={{ background: "white", borderRadius: "14px", overflow: "hidden", boxShadow: "0 4px 24px rgba(0,0,0,0.12)" }}>
          <ReviewTemplateComp resumeData={form} />
        </div>
      </div>
    );
  }
  const inp = { width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' };

  return (
    <div>
      {/* Title bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '13px', color: '#555' }}>Resume Title *</label>
          <input style={inp} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g., Software Engineer Resume" onFocus={e => e.target.style.borderColor='#667eea'} onBlur={e => e.target.style.borderColor='#e1e4e8'} />
        </div>
        <button type="button" onClick={() => setShowPreview(!showPreview)} style={{ background: showPreview ? '#667eea' : '#f0f0ff', color: showPreview ? 'white' : '#667eea', border: 'none', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px', marginTop: '22px' }}>
          {showPreview ? 'Hide Preview' : 'Show Preview'}
        </button>
      </div>

      <StepProgressBar currentStep={step} />

      <div style={{ display: 'grid', gridTemplateColumns: showPreview ? '1fr 1fr' : '1fr', gap: '24px', alignItems: 'start' }}>
        {/* Form panel */}
        <div style={{ background: 'white', borderRadius: '14px', padding: '28px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
          {step === 0 && (<div><TemplateSelector selected={form.templateId} onSelect={id => { setForm(f => ({ ...f, templateId: id })); if (isAutoFill) { setTimeout(() => setAutoFillReview(true), 200); } }} />{isAutoFill && (<div style={{ marginTop: "16px", background: "#e8f4fd", border: "1px solid #90caf9", borderRadius: "10px", padding: "14px 18px", fontSize: "13px", color: "#1565c0" }}><strong>Auto-fill mode:</strong> Select a template above — your profile data will be pre-filled. Review and edit before saving.</div>)}</div>)}
          {step === 1 && <Step1_PersonalInfo data={form.personalInfo} onChange={v => setForm(f => ({ ...f, personalInfo: v }))} />}
          {step === 2 && <Step2_Education   data={form.education}    onChange={v => setForm(f => ({ ...f, education: v }))} />}
          {step === 3 && <Step3_Experience  data={form.experience}   onChange={v => setForm(f => ({ ...f, experience: v }))} />}
          {step === 4 && <Step4_Skills      data={form.skills}       onChange={v => setForm(f => ({ ...f, skills: v }))} />}
          {step === 5 && <Step5_Projects    data={form.projects}     onChange={v => setForm(f => ({ ...f, projects: v }))} />}
          {step === 6 && <Step6_Certifications data={form.certifications} onChange={v => setForm(f => ({ ...f, certifications: v }))} />}

          {/* Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '28px', paddingTop: '20px', borderTop: '1px solid #e8eaf0', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" onClick={onCancel} style={{ background: '#f5f5f5', color: '#666', border: 'none', padding: '11px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}>Cancel</button>
              {step > 0 && <button type="button" onClick={back} style={{ background: '#e8eaf0', color: '#333', border: 'none', padding: '11px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}>← Back</button>}
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" onClick={() => handleSave(false)} disabled={saving} style={{ background: '#fff3e0', color: '#e65100', border: '1px solid #ffcc02', padding: '11px 20px', borderRadius: '8px', cursor: saving ? 'not-allowed' : 'pointer', fontWeight: '600', fontSize: '14px' }}>
                {saving ? 'Saving...' : 'Save Draft'}
              </button>
              {step < 6
                ? <button type="button" onClick={next} style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', border: 'none', padding: '11px 28px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' }}>Next →</button>
                : <button type="button" onClick={() => handleSave(true)} disabled={saving} style={{ background: saving ? '#ccc' : 'linear-gradient(135deg, #28a745, #20c997)', color: 'white', border: 'none', padding: '11px 28px', borderRadius: '8px', cursor: saving ? 'not-allowed' : 'pointer', fontWeight: '700', fontSize: '14px' }}>
                    {saving ? 'Saving...' : 'Save & Finish'}
                  </button>
              }
            </div>
          </div>
        </div>

        {/* Live Preview panel */}
        {showPreview && (
          <div style={{ position: 'sticky', top: '80px', maxHeight: '80vh', overflow: 'auto', borderRadius: '14px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
            <div style={{ background: '#1a1a2e', padding: '10px 16px', borderRadius: '14px 14px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'white', fontWeight: '600', fontSize: '13px' }}>Live Preview</span>
              <span style={{ background: '#667eea', color: 'white', borderRadius: '8px', padding: '2px 10px', fontSize: '11px', fontWeight: '700' }}>{TEMPLATE_NAMES[form.templateId]}</span>
            </div>
            <div style={{ transform: 'scale(0.55)', transformOrigin: 'top left', width: '181.8%', pointerEvents: 'none' }}>
              <TemplateComp resumeData={form} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Main ResumeBuilder Component ─────────────────────────────
const ResumeBuilder = () => {
  const { resumes, loading, saving, error, fetchAllResumes, saveResume, updateResumeById, removeResume } = useResume();
  const { user: authUser } = useAuth(); // registration data: fullName, email
  const [view, setView]               = useState('list');   // 'list' | 'form' | 'preview'
  const [editingResume, setEditingResume] = useState(null);
  const [previewResume, setPreviewResume] = useState(null);
  const [deleteTarget, setDeleteTarget]   = useState(null); // { id, title, cb }
  const [deletingId, setDeletingId]       = useState(null);
  const [showStartChoice, setShowStartChoice] = useState(false);
  const [profileLoading, setProfileLoading]   = useState(false);
  const [isAutoFillMode, setIsAutoFillMode]   = useState(false);

  useEffect(() => { fetchAllResumes(); }, [fetchAllResumes]);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const handleSave = useCallback(async (data, redirect) => {
    let id;
    if (editingResume) {
      const updated = await updateResumeById(editingResume._id, data);
      if (updated) {
        toast.success('Resume updated successfully!');
        id = editingResume._id;
      }
    } else {
      id = await saveResume(data);
      if (id) toast.success('Resume created successfully!');
    }
    if (id && redirect) {
      setEditingResume(null);
      setView('list');
      localStorage.removeItem('resume_builder_draft');
    }
    return id;
  }, [editingResume, saveResume, updateResumeById]);

  const handleDelete = useCallback((id, title, cb) => {
    setDeleteTarget({ id, title, cb });
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeletingId(deleteTarget.id);
    const ok = await removeResume(deleteTarget.id);
    if (ok) toast.success('Resume deleted successfully!');
    else toast.error('Failed to delete resume');
    setDeletingId(null);
    deleteTarget.cb?.();
    setDeleteTarget(null);
  }, [deleteTarget, removeResume]);

  const handleEdit = useCallback((resume) => {
    setEditingResume(resume);
    setView('form');
  }, []);

  const handlePreview = useCallback((resume) => {
    setPreviewResume(resume);
    setView('preview');
  }, []);

  const handleCreateNew = useCallback(() => {
    setShowStartChoice(true);
  }, []);

  const handleStartScratch = useCallback(() => {
    setShowStartChoice(false);
    setEditingResume(null);
    setIsAutoFillMode(false);
    localStorage.removeItem('resume_builder_draft');
    setView('form');
  }, []);

  const handleAutoFill = useCallback(async () => {
    setProfileLoading(true);
    try {
      // Try student profile first, then jobseeker
      let profileData = null;
      try {
        const res = await axiosInstance.get('/profile/student');
        profileData = res.data.data;
      } catch {
        try {
          const res = await axiosInstance.get('/profile/jobseeker');
          profileData = res.data.data;
        } catch { /* no profile */ }
      }

      setShowStartChoice(false);
      setEditingResume(null);
      localStorage.removeItem('resume_builder_draft');

      if (profileData) {
        // Map profile fields to resume form structure
        const prefilled = {
          ...EMPTY_FORM,
          title: ((authUser?.fullName || profileData.fullName || profileData.userId?.fullName || '') + ' Resume').trim() || 'My Resume',
          personalInfo: {
            fullName:  authUser?.fullName || profileData.fullName  || profileData.userId?.fullName || '',
            email:     authUser?.email    || profileData.email     || profileData.userId?.email    || '',
            phone:     profileData.contactNumber || profileData.phone || '',
            location:  [profileData.city, profileData.state, profileData.country].filter(Boolean).join(', '),
            linkedIn:  profileData.linkedinUrl  || '',
            github:    profileData.githubUrl    || '',
            portfolio: profileData.portfolioUrl || '',
            summary:   profileData.summary      || profileData.achievements || '',
          },
          education: (profileData.qualifications || []).map(q => ({
            institution:  q.collegeName  || q.boardName || '',
            degree:       q.qualification || '',
            fieldOfStudy: q.courseName   || q.specialization || '',
            startYear:    '',
            endYear:      q.yearOfPassing ? String(q.yearOfPassing) : '',
            grade:        q.percentage ? (q.percentage + '%') : (q.cgpa ? (q.cgpa + ' CGPA') : ''),
            description:  '',
          })),
          experience: (profileData.experience || []).map(e => ({
            company:     e.companyName || '',
            jobTitle:    e.role || e.type || '',
            location:    '',
            startDate:   '',
            endDate:     e.duration || '',
            isCurrent:   false,
            description: e.responsibilities || '',
          })),
          skills: [
            ...(profileData.technicalSkills || []).map(s => ({ name: s, level: 'Intermediate' })),
            ...(profileData.softSkills      || []).map(s => ({ name: s, level: 'Intermediate' })),
          ],
          projects: (profileData.projects || []).map(p => ({
            title:       p.title || p.name || '',
            description: p.description || '',
            techStack:   Array.isArray(p.techStack) ? p.techStack.join(', ') : (p.techStack || ''),
            liveUrl:     p.liveUrl || '',
            repoUrl:     p.repoUrl || p.githubUrl || '',
          })),
          certifications: (profileData.certifications || []).map(c =>
            typeof c === 'string' ? { name: c, issuer: '', issueDate: '', expiryDate: '', credentialUrl: '' }
            : { name: c.name || c, issuer: c.issuer || '', issueDate: c.issueDate || '', expiryDate: '', credentialUrl: '' }
          ),
        };
        // Save as draft so ResumeForm picks it up
        localStorage.setItem('resume_builder_draft', JSON.stringify(prefilled));
        toast.success('Profile data loaded! Review and edit as needed.');
      } else {
        // No profile — still pre-fill from registration data
        const regPrefilled = {
          ...EMPTY_FORM,
          title: ((authUser?.fullName || '') + ' Resume').trim() || 'My Resume',
          personalInfo: {
            ...EMPTY_FORM.personalInfo,
            fullName: authUser?.fullName || '',
            email:    authUser?.email    || '',
          },
        };
        localStorage.setItem('resume_builder_draft', JSON.stringify(regPrefilled));
        toast.info('No profile found. Pre-filled with your registration name and email.');
      }
      setIsAutoFillMode(true);
      setView('form');
    } catch (err) {
      toast.error('Failed to load profile. Starting blank.');
      setIsAutoFillMode(false);
      setView('form');
    } finally {
      setProfileLoading(false);
    }
  }, []);

  // ── PREVIEW VIEW ──
  if (view === 'preview' && previewResume) {
    return (
      <PreviewModal
        resume={previewResume}
        onClose={() => { setPreviewResume(null); setView('list'); }}
        onEdit={() => { handleEdit(previewResume); setPreviewResume(null); }}
      />
    );
  }

  // ── FORM VIEW ──
  if (view === 'form') {
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <button onClick={() => { setView('list'); setEditingResume(null); }} style={{ background: '#f5f5f5', color: '#333', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>← Back</button>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#1a1a2e', margin: 0 }}>
            {editingResume ? 'Edit Resume' : 'Create New Resume'}
          </h1>
        </div>
        <ResumeForm
          editingResume={editingResume}
          onSave={handleSave}
          onCancel={() => { setView('list'); setEditingResume(null); setIsAutoFillMode(false); }}
          saving={saving}
          isAutoFill={isAutoFillMode && !editingResume}
        />
        {deleteTarget && (
          <DeleteModal
            title={deleteTarget.title}
            onConfirm={confirmDelete}
            onCancel={() => setDeleteTarget(null)}
          />
        )}
      </div>
    );
  }

  // ── LIST VIEW ──
  return (
    <div>
      {showStartChoice && (
        <StartChoiceModal
          onAutoFill={handleAutoFill}
          onScratch={handleStartScratch}
          onCancel={() => setShowStartChoice(false)}
          loading={profileLoading}
        />
      )}
      {deleteTarget && (
        <DeleteModal
          title={deleteTarget.title}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a2e', marginBottom: '4px' }}>My Resumes</h1>
          <p style={{ color: '#666', fontSize: '14px', margin: 0 }}>Build and manage your professional resumes</p>
        </div>
        <button
          onClick={handleCreateNew}
          style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '10px', cursor: 'pointer', fontWeight: '700', fontSize: '14px', boxShadow: '0 4px 12px rgba(102,126,234,0.4)', whiteSpace: 'nowrap' }}
        >
          + Create New Resume
        </button>
      </div>

      {/* Loading skeletons */}
      {loading && (
        <div className="rb-card-grid">
          {[1, 2, 3].map(i => (
            <div key={i} style={{ borderRadius: '14px', overflow: 'hidden', border: '1px solid #e8eaf0' }}>
              <div className="rb-skeleton" style={{ height: '60px' }} />
              <div style={{ padding: '16px' }}>
                <div className="rb-skeleton" style={{ height: '16px', width: '60%', marginBottom: '8px' }} />
                <div className="rb-skeleton" style={{ height: '12px', width: '40%', marginBottom: '16px' }} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  {[1,2,3,4].map(j => <div key={j} className="rb-skeleton" style={{ height: '36px', borderRadius: '8px' }} />)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && resumes.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '16px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>📄</div>
          <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#1a1a2e', marginBottom: '8px' }}>No resumes yet</h2>
          <p style={{ color: '#666', fontSize: '15px', marginBottom: '28px' }}>Create your first professional resume in minutes!</p>
          <button
            onClick={handleCreateNew}
            style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', border: 'none', padding: '14px 32px', borderRadius: '10px', cursor: 'pointer', fontWeight: '700', fontSize: '15px', boxShadow: '0 4px 12px rgba(102,126,234,0.4)' }}
          >
            + Create Your First Resume
          </button>
        </div>
      )}

      {/* Resume cards grid */}
      {!loading && resumes.length > 0 && (
        <div className="rb-card-grid">
          {resumes.map(resume => (
            <ResumeCard
              key={resume._id}
              resume={resume}
              onEdit={() => handleEdit(resume)}
              onPreview={() => handlePreview(resume)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ResumeBuilder;