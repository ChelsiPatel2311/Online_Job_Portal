import React, { useRef, useState } from 'react';
import generatePDF, { Resolution, Margin } from 'react-to-pdf';
import Template1_Classic  from '../components/templates/Template1_Classic';
import Template2_Modern   from '../components/templates/Template2_Modern';
import Template3_Creative from '../components/templates/Template3_Creative';
import Template4_Minimal  from '../components/templates/Template4_Minimal';

const TEMPLATE_MAP = { template1: Template1_Classic, template2: Template2_Modern, template3: Template3_Creative, template4: Template4_Minimal };
const TEMPLATE_NAMES = { template1: 'Classic', template2: 'Modern', template3: 'Creative', template4: 'Minimal' };
const TEMPLATE_COLORS = { template1: '#1a237e', template2: '#2d3748', template3: '#00897b', template4: '#333' };

const ResumeCard = ({ resume, onEdit, onDelete, onPreview }) => {
  const pdfRef = useRef();
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const TemplateComp = TEMPLATE_MAP[resume.templateId] || Template1_Classic;
  const color = TEMPLATE_COLORS[resume.templateId] || '#667eea';
  const name = resume.personalInfo?.fullName || 'No Name';
  const updated = resume.updatedAt ? new Date(resume.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await generatePDF(pdfRef, {
        filename: `${resume.title}_${name}_Resume.pdf`,
        resolution: Resolution.HIGH,
        page: { margin: Margin.SMALL, format: 'A4', orientation: 'portrait' },
      });
    } catch (e) { console.error(e); }
    setDownloading(false);
  };

  return (
    <div style={{ background: 'white', borderRadius: '14px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', overflow: 'hidden', border: '1px solid #e8eaf0', transition: 'transform 0.2s, box-shadow 0.2s' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'; }}
    >
      {/* Color header */}
      <div style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)`, padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: 'white', fontWeight: '800', fontSize: '15px', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{resume.title}</span>
        <span style={{ background: 'rgba(255,255,255,0.25)', color: 'white', borderRadius: '10px', padding: '3px 10px', fontSize: '11px', fontWeight: '700', marginLeft: '8px', whiteSpace: 'nowrap' }}>
          {TEMPLATE_NAMES[resume.templateId] || 'Classic'}
        </span>
      </div>

      {/* Body */}
      <div style={{ padding: '16px 20px' }}>
        <div style={{ fontWeight: '600', color: '#1a1a2e', fontSize: '14px', marginBottom: '4px' }}>{name}</div>
        {updated && <div style={{ color: '#999', fontSize: '12px', marginBottom: '14px' }}>Updated: {updated}</div>}

        {/* Stats */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {[
            { label: 'Skills',   val: resume.skills?.length || 0 },
            { label: 'Projects', val: resume.projects?.length || 0 },
            { label: 'Exp',      val: resume.experience?.length || 0 },
          ].map(s => (
            <div key={s.label} style={{ background: '#f8f9ff', borderRadius: '8px', padding: '6px 12px', textAlign: 'center' }}>
              <div style={{ fontWeight: '800', color: color, fontSize: '16px' }}>{s.val}</div>
              <div style={{ color: '#999', fontSize: '10px', fontWeight: '600' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <button onClick={onPreview} style={{ background: '#f0f0ff', color: '#667eea', border: 'none', padding: '9px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '12px' }}>
            Preview
          </button>
          <button onClick={onEdit} style={{ background: '#e8f5e9', color: '#1b5e20', border: 'none', padding: '9px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '12px' }}>
            Edit
          </button>
          <button onClick={handleDownload} disabled={downloading} style={{ background: '#e3f2fd', color: '#1565c0', border: 'none', padding: '9px', borderRadius: '8px', cursor: downloading ? 'not-allowed' : 'pointer', fontWeight: '600', fontSize: '12px' }}>
            {downloading ? 'Generating...' : 'Download PDF'}
          </button>
          <button onClick={() => { setDeleting(true); onDelete(resume._id, resume.title, () => setDeleting(false)); }} disabled={deleting} style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '9px', borderRadius: '8px', cursor: deleting ? 'not-allowed' : 'pointer', fontWeight: '600', fontSize: '12px' }}>
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>

      {/* Hidden PDF target */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
        <div ref={pdfRef} style={{ width: '210mm', background: 'white' }}>
          <TemplateComp resumeData={resume} />
        </div>
      </div>
    </div>
  );
};

export default ResumeCard;